# SPDX-License-Identifier: Apache-2.0
# Copyright (c) The CivicCast Authors
"""Agent-Ready public OpenAPI split, discovery routes, fault-injection, and manifest checks."""

from __future__ import annotations

import json
import re
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from civiccast.agenda_import.config import validate_portal_url
from civiccast.ai_models.cloud import ollama_cloud, openrouter
from civiccast.app import _env_flag, _filter_public_openapi, create_app


def test_public_openapi_excludes_staff_and_works_in_lan_only_mode(monkeypatch) -> None:
    monkeypatch.setenv("CIVICCAST_LAN_ONLY_STATION", "1")
    monkeypatch.setenv("CIVICCAST_STAFF_TOKEN", "test-staff-token-0123456789abcdef")

    client = TestClient(create_app())

    # Existing F-06 guarantee: /openapi.json stays behind staff auth on LAN-only stations.
    assert client.get("/openapi.json").status_code == 401
    # Invalid bearer token is also rejected with 401.
    assert (
        client.get("/openapi.json", headers={"Authorization": "Bearer wrong-token"}).status_code
        == 401
    )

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


def test_robots_and_llms_defaults_and_operator_toggles_and_route_truth(monkeypatch) -> None:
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

    # Deterministic Route-Truth Check: every non-wildcard route listed in BOTH
    # runtime /llms.txt AND static docs/llms.txt must resolve in public OpenAPI or discovery.
    pub_paths = set(client.get("/api/public/openapi.json").json()["paths"].keys())
    builtin_discovery = {"/robots.txt", "/llms.txt", "/api/public/openapi.json", "/health"}
    advertised = re.findall(r"`(/[a-zA-Z0-9_./{}-]+)`", llms.text)
    static_llms = (Path(__file__).resolve().parent.parent / "docs" / "llms.txt").read_text(
        encoding="utf-8"
    )
    static_advertised = re.findall(r"`(/[a-zA-Z0-9_./{}-]+)`", static_llms)
    assert advertised, "Expected /llms.txt to advertise at least one route"
    assert static_advertised, "Expected docs/llms.txt to advertise at least one route"
    for source_label, routes in (("/llms.txt", advertised), ("docs/llms.txt", static_advertised)):
        for route in routes:
            if route.endswith("*"):
                continue
            assert route in pub_paths or route in builtin_discovery, (
                f"{source_label} advertises non-existent public route: {route}"
            )

    monkeypatch.setenv("CIVICCAST_AGENT_AI_TRAIN_ALLOW", "1")
    robots_train = client.get("/robots.txt")
    assert "Content-Signal: search=yes, ai-input=yes, ai-train=yes" in robots_train.text

    monkeypatch.setenv("CIVICCAST_AGENT_PUBLIC_ALLOW", "0")
    robots_off = client.get("/robots.txt")
    assert "Content-Signal: search=no, ai-input=no, ai-train=yes" in robots_off.text
    assert "Disallow: /" in robots_off.text


def test_env_flag_typos_fail_closed_with_warning(monkeypatch, caplog) -> None:
    for false_word in ("0", "false", "no", "off", "disabled", "n", "none"):
        monkeypatch.setenv("CIVICCAST_AGENT_PUBLIC_ALLOW", false_word)
        assert _env_flag("CIVICCAST_AGENT_PUBLIC_ALLOW", default=True) is False

    for typo in ("flase", "yess", "garbage"):
        monkeypatch.setenv("CIVICCAST_AGENT_PUBLIC_ALLOW", typo)
        with caplog.at_level("WARNING"):
            assert _env_flag("CIVICCAST_AGENT_PUBLIC_ALLOW", default=True) is False
        assert typo in caplog.text
        caplog.clear()

    for true_word in ("1", "true", "yes", "on"):
        monkeypatch.setenv("CIVICCAST_AGENT_PUBLIC_ALLOW", true_word)
        assert _env_flag("CIVICCAST_AGENT_PUBLIC_ALLOW", default=False) is True


def test_install_manifest_is_valid_v1_strict() -> None:
    """Validate install-manifest.json strictly with zero silent sibling-repo skips."""
    repo_root = Path(__file__).resolve().parent.parent
    manifest_path = repo_root / "install-manifest.json"
    data = json.loads(manifest_path.read_text(encoding="utf-8"))

    allowed_top = {
        "schema_version",
        "product",
        "summary",
        "version",
        "license",
        "homepage",
        "repository",
        "agent_readiness_level",
        "unreleased_main_level",
        "platforms",
        "health_endpoints",
        "doctor_command",
        "public_endpoints",
        "operator_controls",
        "human_only_gates",
    }
    assert set(data.keys()).issubset(allowed_top)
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
    assert data["version"] == "1.0.0"
    # Manifest-vs-Tag Truth Rule: v1.0.0 download is Level 1; Level 2 is unreleased on main.
    assert data["agent_readiness_level"] == 1
    assert data["unreleased_main_level"] == 2
    assert data["platforms"][0]["install_kind"] == "script"
    assert data["platforms"][0]["download_url"].startswith("https://")
    assert data["platforms"][0]["checksums_url"].startswith("https://")
    assert data["public_endpoints"]["openapi_public"] == "/api/public/openapi.json"
    assert data["operator_controls"]["public_agents_default"] is True
    assert data["operator_controls"]["ai_training_default"] is False
    assert data["operator_controls"]["delegated_agents_default"] is False


def test_filter_public_openapi_strips_security_traversal_and_unescapes_refs() -> None:
    raw = {
        "openapi": "3.1.0",
        "info": {"title": "CivicCast", "version": "1.0.0"},
        "paths": {
            "/api/public/catalog": {
                "get": {
                    "security": [{"StaffBearer": []}],
                    "responses": {"200": {"$ref": "#/components/schemas/Foo~1Bar"}},
                },
                "post": {"responses": {"200": {"description": "should strip"}}},
            },
            "/api/public/../staff/secret": {
                "get": {"responses": {"200": {"description": "hidden"}}}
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


def test_validate_portal_url_blocks_non_canonical_numeric_ips() -> None:
    for bad_url in (
        "http://2130706433/agendas",
        "http://0x7f000001/agendas",
        "http://0177.0.0.1/agendas",
        "http://127.0.0.1/agendas",
        "http://169.254.169.254/latest",
    ):
        with pytest.raises(ValueError):
            validate_portal_url(bad_url)
    assert validate_portal_url("https://meetings.example.gov/agendas") == (
        "https://meetings.example.gov/agendas"
    )
    # Canonical public IPv4 literals must still be allowed.
    assert validate_portal_url("https://93.184.216.34/agendas") == "https://93.184.216.34/agendas"


def test_cloud_adapters_reject_oversized_responses(monkeypatch) -> None:
    from types import SimpleNamespace

    class _BigResp:
        def __enter__(self):
            return self

        def __exit__(self, *args):
            return False

        def read(self, n: int = -1) -> bytes:
            return b"x" * (n if n > 0 else 12 * 1024 * 1024)

    fake_tier = SimpleNamespace(model_id="test/model")
    monkeypatch.setattr(openrouter, "_resolve_tier", lambda *_a, **_k: fake_tier)
    monkeypatch.setattr(openrouter.egress, "urlopen", lambda *a, **k: _BigResp())
    or_adapter = openrouter.OpenRouterAdapter(
        model_key="test-key",
        credential_ref="ref",
        resolve_secret=lambda _ref: "dummy-token",
        consent_accepted=True,
    )
    with pytest.raises(openrouter.egress.CloudRuntimeUnavailableError, match="byte limit"):
        or_adapter.generate(prompt="hello")

    monkeypatch.setattr(ollama_cloud, "_resolve_tier", lambda *_a, **_k: fake_tier)
    monkeypatch.setattr(ollama_cloud.egress, "urlopen", lambda *a, **k: _BigResp())
    oc_adapter = ollama_cloud.OllamaCloudAdapter(
        model_key="test-key",
        credential_ref="ref",
        resolve_secret=lambda _ref: "dummy-token",
        consent_accepted=True,
    )
    with pytest.raises(ollama_cloud.egress.CloudRuntimeUnavailableError, match="byte limit"):
        oc_adapter.generate(prompt="hello")
