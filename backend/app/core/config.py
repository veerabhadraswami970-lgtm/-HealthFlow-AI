from pydantic_settings import BaseSettings
from typing import List


class Settings(BaseSettings):
    APP_NAME: str = "HealthFlow AI"
    APP_VERSION: str = "1.0.0"
    DEBUG: bool = True

    # Firebase
    FIREBASE_SERVICE_ACCOUNT_KEY: str = "./firebase-service-account.json"
    FIREBASE_STORAGE_BUCKET: str = ""

    # OpenAI
    OPENAI_API_KEY: str = ""

    # Google Cloud
    GOOGLE_CLOUD_PROJECT: str = ""

    # CORS
    ALLOWED_ORIGINS: str = "http://localhost:5173,http://localhost:3000"

    # Maps
    GOOGLE_MAPS_API_KEY: str = ""

    @property
    def allowed_origins_list(self) -> List[str]:
        return [o.strip() for o in self.ALLOWED_ORIGINS.split(",")]

    class Config:
        env_file = ".env"
        case_sensitive = True


settings = Settings()
