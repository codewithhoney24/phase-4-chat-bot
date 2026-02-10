from pydantic_settings import BaseSettings
from typing import Optional
from pydantic import Field


class Settings(BaseSettings):
    database_url: Optional[str] = Field(default=None, env="DATABASE_URL")
    openai_api_key: Optional[str] = Field(default=None, env="OPENAI_API_KEY")
    auth_secret: Optional[str] = Field(default=None, env="AUTH_SECRET")
    log_level: str = Field(default="INFO", env="LOG_LEVEL")

    model_config = {
        "env_file": ".env",
        "extra": "ignore"
    }


settings = Settings()