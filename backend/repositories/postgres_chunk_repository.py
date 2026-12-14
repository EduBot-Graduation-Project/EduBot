
from backend.repositories.chunk_repository import ChunkRepository
from backend.models.schemas import ChunkRequest
from backend.Database.connection import get_connection


class PostgresChunkRepository(ChunkRepository):

    def get_chunk(self, chunk_id: int) -> ChunkRequest | None:

        with get_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT chunk_id, lecture_id, text, language
                    FROM chunks
                    WHERE chunk_id = %s
                    """,
                    (chunk_id,)
                )

                row = cursor.fetchone()

        if row is None:
            return None

        return ChunkRequest(
            chunk_id=row[0],
            lecture_id=row[1],
            text=row[2],
            language=row[3]
        )

    def get_lecture_chunks(
        self, lecture_id: int
    ) -> list[ChunkRequest]:

        with get_connection() as conn:
            with conn.cursor() as cursor:
                cursor.execute(
                    """
                    SELECT chunk_id, lecture_id, text, language
                    FROM chunks
                    WHERE lecture_id = %s
                    ORDER BY chunk_id
                    """,
                    (lecture_id,)
                )

                rows = cursor.fetchall()

        return [
            ChunkRequest(
                chunk_id=row[0],
                lecture_id=row[1],
                text=row[2],
                language=row[3]
            )
            for row in rows
        ]