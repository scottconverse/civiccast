# SPDX-License-Identifier: Apache-2.0
# Copyright (c) The CivicCast Authors
"""Agent-Ready public OpenAPI split, discovery routes, and manifest checks."""

from __future__ import annotations

import importlib.util
import json
from pathlib import Path

from fastapi.testclient import TestClient

from civiccast.app import _filter_public_openapi, create_app


def test_public_openapi_excludes_staff_and_works_in_lan_only_mode(monkeypatch) -> None:
    monkeypatch.setenv("CIVICCAST_LAN_ONLY_STATION", "1")
    monkeypatch.setenv("CIVICCAST_STAFF_TOKEN", "test-staff-token-0123456789abcdef")

    client = TestClient(create_app())

    # Existing F-06 guarantee: /openapi.json stays behind staff auth on LAN-only stations.
    assert client.get("/openapi.json").status_code == 401

    # Public OpenAPI is always unauthenticated, read-only methods only, zero staff routes.
    pub = client.get("/api/public/openapi.json")
    assert pub.status_code == 200
    schema = pub.json()
    paths = schema["paths"]
    assert "/health" in paths
    assert "/api/public/assets" in paths
    assert not any(p.startswith("/api/staff/") for p in paths)
    assert not any(p.startswith("/api/installer/") for p in paths)
    assert "securitySchemes" not in schema.get("components", {})
    for path_item in paths.values():
        assert set(path_item.keys()).issubset({"get", "head", "options"})


def test_robots_and_llms_defaults_and_operator_toggles(monkeypatch) -> None:
    monkeypatch.delenv("CIVICCAST_AGENT_PUBLIC_ALLOW", raising=False)
    monkeypatch.delenv("CIVICCAST_AGENT_AI_TRAIN_ALLOW", raising=False)

    client = TestClient(create_app())

    robots = client.get("/robots.txt")
    assert robots.status_code == 200
    assert "Content-Signal: search=yes, ai-input=yes, ai-train=no" in robots.text
    assert "Allow: /api/public/" in robots.text
    assert "Disallow: /openapi.json" in robots.text
    assert "Disallow: /api/staff/" in robots.text

    llms = client.get("/llms.txt")
    assert llms.status_code == 200
    assert "/api/public/openapi.json" in llms.text
    assert "/health" in llms.text

    monkeypatch.setenv("CIVICCAST_AGENT_AI_TRAIN_ALLOW", "1")
    robots_train = client.get("/robots.txt")
    assert "Content-Signal: search=yes, ai-input=yes, ai-train=yes" in robots_train.text

    monkeypatch.setenv("CIVICCAST_AGENT_PUBLIC_ALLOW", "0")
    robots_off = client.get("/robots.txt")
    assert "Content-Signal: search=no, ai-input=no, ai-train=yes" in robots_off.text
    assert "Disallow: /" in robots_off.text


def test_install_manifest_is_valid_v1_and_passes_agent_check() -> None:
    repo_root = Path(__file__).resolve().parent.parent
    manifest_path = repo_root / "install-manifest.json"
    data = json.loads(manifest_path.read_text(encoding="utf-8"))

    for key in (
        "schema_version",
        "product",
        "version",
        "license",
        "repository",
        "agent_readiness_level",
        "platforms",
        "health_endpoints",
        "public_endpoints",
        "operator_controls",
    ):
        assert key in data, f"Missing {key}"
    assert data["schema_version"] == "1.0"
    assert data["platforms"][0]["install_kind"] == "script"
    assert data["platforms"][0]["download_url"].startswith("https://")
    assert data["platforms"][0]["checksums_url"].startswith("https://")
    assert data["operator_controls"]["public_agents_default"] is True
    assert data["operator_controls"]["ai_training_default"] is False
    assert data["operator_controls"]["delegated_agents_default"] is False

    checker_path = (
        repo_root.parent
        / "forkcommons-dot-github"
        / "tools"
        / "forkcommons-agent-check"
        / "agent_check.py"
    )
    if checker_path.exists():
        spec = importlib.util.spec_from_file_location("agent_check", checker_path)
        assert spec and spec.loader
        mod = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(mod)
        res = mod.verify_manifest_file(manifest_path)
        assert res["verdict"] == "PASS", res


def test_filter_public_openapi_strips_security_and_unescapes_json_pointer_refs() -> None:
    raw = {
        "openapi": "3.1.0",
        "info": {"title": "CivicCast", "version": "1.0.0"},
        "paths": {
            "/api/public/catalog": {
                "get": {
                    "security": [{"StaffBearer": []}],
                    "responses": {
                        "200": {"$ref": "#/components/schemas/Foo~1Bar"}
                    },
                },
                "post": {"responses": {"200": {"description": "should strip"}}},
            },
            "/api/staff/secret": {"get": {"responses": {"200": {"description": "hidden"}}}},
        },
        "components": {
            "securitySchemes": {"StaffBearer": {"type": "http", "scheme": "bearer"}},
            "schemas": {"Foo/Bar": {"type": "object"}},
        },
    }
    filtered = _filter_public_openapi(raw)
    assert list(filtered["paths"].keys()) == ["/api/public/catalog"]
    assert list(filtered["paths"]["/api/public/catalog"].keys()) == ["get"]
    assert "security" not in filtered["paths"]["/api/public/catalog"]["get"]
    assert "securitySchemes" not in filtered["components"]
    assert "Foo/Bar" in filtered["components"]["schemas"]
