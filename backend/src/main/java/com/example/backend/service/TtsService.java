package com.example.backend.service;

import org.springframework.stereotype.Service;

import java.io.File;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.UUID;

@Service
public class TtsService {

    public byte[] generateMp3(String text, String language, String voice) throws IOException, InterruptedException {
        String id = UUID.randomUUID().toString();
        Path wavPath = Path.of("/tmp/tts-" + id + ".wav");
        Path mp3Path = Path.of("/tmp/tts-" + id + ".mp3");

        // Selected voice/language ke hisaab se espeak-ng voice map karo
        String espeakVoice = mapVoice(language, voice);

        try {
            // 1. Text -> WAV using espeak-ng
            ProcessBuilder espeakPb = new ProcessBuilder(
                "espeak-ng",
                "-v", espeakVoice,
                "-w", wavPath.toString(),
                text
            );
            Process espeakProc = espeakPb.start();
            if (espeakProc.waitFor() != 0) {
                throw new RuntimeException("espeak-ng failed to generate audio.");
            }

            // 2. WAV -> MP3 using ffmpeg
            ProcessBuilder ffmpegPb = new ProcessBuilder(
                "ffmpeg", "-y",
                "-i", wavPath.toString(),
                mp3Path.toString()
            );
            ffmpegPb.redirectErrorStream(true);
            Process ffmpegProc = ffmpegPb.start();
            if (ffmpegProc.waitFor() != 0) {
                throw new RuntimeException("ffmpeg failed to convert audio to MP3.");
            }

            // 3. MP3 file ko bytes ke roop me return karo
            return Files.readAllBytes(mp3Path);
        } finally {
            // Temporary files clean up karo
            Files.deleteIfExists(wavPath);
            Files.deleteIfExists(mp3Path);
        }
    }

    private String mapVoice(String language, String voice) {
        if ("hi-IN".equals(language)) {
            return voice.contains("female") ? "hi+f3" : "hi";
        }
        return voice.contains("female") ? "en-us+f3" : "en-us";
    }
}