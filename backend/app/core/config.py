from pathlib import Path

from pydantic import Field
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = Field(default="Resume Template Service")
    storage_path: str = Field(default="storage")
    templates_path: str = Field(default="storage/templates")
    frontend_path: Path = Field(default=Path(__file__).resolve().parent.parent / "frontend")


settings = Settings()


