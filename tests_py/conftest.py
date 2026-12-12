"""Load the integration's pure modules by path (no Home Assistant install needed)."""

import importlib.util
import sys
from pathlib import Path

PKG = Path(__file__).resolve().parent.parent / "custom_components" / "openui"


def load(name: str):
    spec = importlib.util.spec_from_file_location(f"openui_{name}", PKG / f"{name}.py")
    module = importlib.util.module_from_spec(spec)
    sys.modules[spec.name] = module
    spec.loader.exec_module(module)
    return module
