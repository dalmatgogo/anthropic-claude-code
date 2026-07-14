import os
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    oci_config_file: str = "~/.oci/config"
    oci_config_profile: str = "DEFAULT"
    oci_bucket_name: str = "tennis-matches"
    oci_namespace: str = ""

    anthropic_api_key: str = ""

    upload_dir: str = "./uploads"
    max_upload_size_mb: int = 2048
    frame_extraction_interval: float = 2.0

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
os.makedirs(settings.upload_dir, exist_ok=True)
