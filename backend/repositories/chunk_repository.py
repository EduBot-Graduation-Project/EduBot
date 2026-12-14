
from abc import ABC, abstractmethod

from backend.models.schemas import ChunkRequest


class ChunkRepository(ABC):

    @abstractmethod
    def get_chunk(self, chunk_id: int) -> ChunkRequest | None:
        pass

    @abstractmethod
    def get_lecture_chunks(
        self, lecture_id: int
    ) -> list[ChunkRequest]:
        pass


class MockChunkRepository(ChunkRepository):

    def __init__(self, chunks: list[ChunkRequest] | None = None):
        self._chunks = chunks if chunks is not None else []

    def get_chunk(self, chunk_id: int) -> ChunkRequest | None:
        for chunk in self._chunks:
            if chunk.chunk_id == chunk_id:
                return chunk

        return None

    def get_lecture_chunks(
        self, lecture_id: int
    ) -> list[ChunkRequest]:

        return [
            chunk
            for chunk in self._chunks
            if chunk.lecture_id == lecture_id
        ]
