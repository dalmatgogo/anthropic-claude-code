import base64
import logging
import os
import tempfile

import cv2
import numpy as np

from .config import settings

logger = logging.getLogger(__name__)


class VideoProcessor:
    def extract_frames(self, video_path: str, interval_seconds: float | None = None) -> list[dict]:
        if interval_seconds is None:
            interval_seconds = settings.frame_extraction_interval

        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"Cannot open video: {video_path}")

        fps = cap.get(cv2.CAP_PROP_FPS)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
        duration = total_frames / fps if fps > 0 else 0
        frame_interval = int(fps * interval_seconds)

        logger.info(
            "Video: %.1f fps, %d frames, %.1f seconds", fps, total_frames, duration
        )

        frames = []
        frame_count = 0

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            if frame_count % frame_interval == 0:
                timestamp = frame_count / fps
                frame_data = self._process_frame(frame, timestamp)
                frames.append(frame_data)

            frame_count += 1

        cap.release()
        logger.info("Extracted %d frames from video", len(frames))
        return frames

    def extract_key_frames(self, video_path: str, max_frames: int = 150) -> list[dict]:
        """Extract frames focusing on action moments using motion detection."""
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"Cannot open video: {video_path}")

        fps = cap.get(cv2.CAP_PROP_FPS)
        total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))

        all_motion_scores = []
        prev_gray = None
        frame_idx = 0
        sample_interval = max(1, int(fps / 4))

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            if frame_idx % sample_interval == 0:
                gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
                gray = cv2.GaussianBlur(gray, (21, 21), 0)

                if prev_gray is not None:
                    diff = cv2.absdiff(prev_gray, gray)
                    motion_score = np.mean(diff)
                    all_motion_scores.append((frame_idx, motion_score))

                prev_gray = gray

            frame_idx += 1

        cap.release()

        if not all_motion_scores:
            return self.extract_frames(video_path)

        all_motion_scores.sort(key=lambda x: x[1], reverse=True)
        selected_indices = set()
        min_gap = int(fps * 1.5)

        for idx, score in all_motion_scores:
            if len(selected_indices) >= max_frames:
                break
            if all(abs(idx - s) >= min_gap for s in selected_indices):
                selected_indices.add(idx)

        # Also include evenly spaced frames to ensure coverage
        even_interval = max(1, total_frames // (max_frames // 3))
        for i in range(0, total_frames, even_interval):
            if len(selected_indices) < max_frames:
                selected_indices.add(i)

        selected_indices = sorted(selected_indices)

        cap = cv2.VideoCapture(video_path)
        frames = []
        frame_idx = 0

        while True:
            ret, frame = cap.read()
            if not ret:
                break

            if frame_idx in selected_indices:
                timestamp = frame_idx / fps
                frame_data = self._process_frame(frame, timestamp)
                frames.append(frame_data)

            frame_idx += 1

        cap.release()
        logger.info("Extracted %d key frames", len(frames))
        return frames

    def _process_frame(self, frame: np.ndarray, timestamp: float) -> dict:
        height, width = frame.shape[:2]
        max_dim = 1024
        if max(height, width) > max_dim:
            scale = max_dim / max(height, width)
            frame = cv2.resize(frame, (int(width * scale), int(height * scale)))

        _, buffer = cv2.imencode(".jpg", frame, [cv2.IMWRITE_JPEG_QUALITY, 85])
        b64 = base64.b64encode(buffer).decode("utf-8")

        return {
            "timestamp": timestamp,
            "base64": b64,
            "width": frame.shape[1],
            "height": frame.shape[0],
        }

    def get_video_info(self, video_path: str) -> dict:
        cap = cv2.VideoCapture(video_path)
        if not cap.isOpened():
            raise ValueError(f"Cannot open video: {video_path}")

        info = {
            "fps": cap.get(cv2.CAP_PROP_FPS),
            "total_frames": int(cap.get(cv2.CAP_PROP_FRAME_COUNT)),
            "width": int(cap.get(cv2.CAP_PROP_FRAME_WIDTH)),
            "height": int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT)),
        }
        info["duration_seconds"] = (
            info["total_frames"] / info["fps"] if info["fps"] > 0 else 0
        )

        cap.release()
        return info


video_processor = VideoProcessor()
