import os
import logging

import oci
from oci.object_storage import ObjectStorageClient

from .config import settings

logger = logging.getLogger(__name__)


class OracleStorage:
    def __init__(self):
        self._client: ObjectStorageClient | None = None
        self._namespace: str | None = None

    def _get_client(self) -> ObjectStorageClient:
        if self._client is None:
            config_file = os.path.expanduser(settings.oci_config_file)
            config = oci.config.from_file(config_file, settings.oci_config_profile)
            self._client = ObjectStorageClient(config)
        return self._client

    def _get_namespace(self) -> str:
        if self._namespace is None:
            if settings.oci_namespace:
                self._namespace = settings.oci_namespace
            else:
                self._namespace = self._get_client().get_namespace().data
        return self._namespace

    def upload_file(self, file_path: str, object_name: str) -> str:
        client = self._get_client()
        namespace = self._get_namespace()

        with open(file_path, "rb") as f:
            client.put_object(
                namespace_name=namespace,
                bucket_name=settings.oci_bucket_name,
                object_name=object_name,
                put_object_body=f,
            )

        logger.info("Uploaded %s to Oracle bucket %s", object_name, settings.oci_bucket_name)
        return object_name

    def get_download_url(self, object_name: str, expiry_seconds: int = 3600) -> str:
        client = self._get_client()
        namespace = self._get_namespace()

        par_details = oci.object_storage.models.CreatePreauthenticatedRequestDetails(
            name=f"download-{object_name}",
            object_name=object_name,
            access_type="ObjectRead",
            time_expires=oci.util.formatted_flat_dict({}),
        )

        par = client.create_preauthenticated_request(
            namespace_name=namespace,
            bucket_name=settings.oci_bucket_name,
            create_preauthenticated_request_details=par_details,
        )

        return par.data.full_path

    def delete_object(self, object_name: str):
        client = self._get_client()
        namespace = self._get_namespace()

        client.delete_object(
            namespace_name=namespace,
            bucket_name=settings.oci_bucket_name,
            object_name=object_name,
        )
        logger.info("Deleted %s from Oracle bucket", object_name)

    def list_objects(self, prefix: str = "") -> list[str]:
        client = self._get_client()
        namespace = self._get_namespace()

        response = client.list_objects(
            namespace_name=namespace,
            bucket_name=settings.oci_bucket_name,
            prefix=prefix,
        )

        return [obj.name for obj in response.data.objects]


oracle_storage = OracleStorage()
