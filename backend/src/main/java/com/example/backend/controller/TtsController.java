package com.example.backend.controller;

import com.example.backend.dto.TtsRequest;
import com.example.backend.service.TtsService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class TtsController {

    private final TtsService ttsService;

    public TtsController(TtsService ttsService) {
        this.ttsService = ttsService;
    }

    @GetMapping("/health")
    public Map<String, String> health() {
        return Map.of("status", "OK");
    }

    @GetMapping("/voices")
    public List<Map<String, String>> getVoices() {
        return List.of(
            Map.of("id", "en-US-female", "language", "en-US", "label", "English (Female)"),
            Map.of("id", "en-US-male", "language", "en-US", "label", "English (Male)"),
            Map.of("id", "hi-IN-female", "language", "hi-IN", "label", "Hindi (Female)"),
            Map.of("id", "hi-IN-male", "language", "hi-IN", "label", "Hindi (Male)")
        );
    }

    @PostMapping("/tts")
    public ResponseEntity<byte[]> generateSpeech(@Valid @RequestBody TtsRequest request) {
        try {
            byte[] mp3Bytes = ttsService.generateMp3(
                request.getText(),
                request.getLanguage(),
                request.getVoice()
            );

            return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"speech.mp3\"")
                .contentType(MediaType.parseMediaType("audio/mpeg"))
                .body(mp3Bytes);
        } catch (Exception e) {
            return ResponseEntity.internalServerError().build();
        }
    }
}