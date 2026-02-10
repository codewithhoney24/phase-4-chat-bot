'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Mic, MicOff, Volume2, VolumeX, Loader2, Sparkles, X } from 'lucide-react';
import { useChatKit } from '@/contexts/ChatKitContext';

interface VoiceAssistantProps {
  onClose?: () => void;
}

const VoiceAssistant: React.FC<VoiceAssistantProps> = ({ onClose }) => {
  const { session, sendMessage, isPending } = useChatKit();
  
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [transcript, setTranscript] = useState<string>('');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('en-US');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSpeechSupported, setIsSpeechSupported] = useState<boolean>(true);
  const [lastResponse, setLastResponse] = useState<string>('');
  
  const recognitionRef = useRef<any>(null);
  const synthesisRef = useRef<SpeechSynthesisUtterance | null>(null);

  // Supported languages
  const supportedLanguages = [
    { code: 'en-US', name: 'English (US)' },
    { code: 'en-GB', name: 'English (UK)' },
    { code: 'es-ES', name: 'Spanish' },
    { code: 'fr-FR', name: 'French' },
    { code: 'de-DE', name: 'German' },
    { code: 'ja-JP', name: 'Japanese' },
    { code: 'ko-KR', name: 'Korean' },
    { code: 'zh-CN', name: 'Chinese' },
    { code: 'hi-IN', name: 'Hindi' },
    { code: 'ar-SA', name: 'Arabic' },
    { code: 'ru-RU', name: 'Russian' },
    { code: 'pt-BR', name: 'Portuguese' },
    { code: 'it-IT', name: 'Italian' },
    { code: 'ur-PK', name: 'Urdu' },
  ];

  // Check browser support
  useEffect(() => {
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsSpeechSupported(false);
      console.error('Speech recognition not supported');
    } else {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = selectedLanguage;
      
      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setTranscript(transcript);
        handleVoiceInput(transcript);
      };
      
      recognition.onerror = (event: any) => {
        // Handle different types of speech recognition errors
        let errorMessage = 'Unknown speech recognition error occurred.';

        switch (event.error) {
          case 'no-speech':
            errorMessage = 'No speech was detected. Please try again.';
            break;
          case 'audio-capture':
            errorMessage = 'No microphone was found or access was denied.';
            break;
          case 'not-allowed':
            errorMessage = 'Microphone access was blocked or not allowed.';
            break;
          case 'network':
            errorMessage = 'Network error occurred during speech recognition.';
            break;
          case 'aborted':
            errorMessage = 'Speech recognition was aborted.';
            break;
          case 'other':
            errorMessage = 'An unexpected error occurred.';
            break;
          default:
            errorMessage = `Speech recognition error: ${event.error || 'Unknown error'}`;
        }

        console.warn('Speech recognition error:', errorMessage);
        console.debug('Speech recognition error details:', event);

        setIsRecording(false);
        setIsLoading(false);
      };
      
      recognition.onend = () => {
        setIsRecording(false);
        setIsLoading(false);
      };
      
      recognitionRef.current = recognition;
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [selectedLanguage]);

  const handleVoiceInput = async (text: string) => {
    setIsLoading(true);
    
    try {
      // Send message to chatbot
      await sendMessage(text);
      
      // In a real implementation, you would get the response from the context
      // For now, we'll use a mock response
      const mockResponse = "I've received your request. Let me help you with that.";
      setLastResponse(mockResponse);
      
      // Speak the response
      speakResponse(mockResponse);
    } catch (error) {
      console.error('Error processing voice input:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const speakResponse = (text: string) => {
    if (!('speechSynthesis' in window)) {
      console.error('Speech synthesis not supported');
      return;
    }

    // Cancel any ongoing speech
    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = selectedLanguage;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    utterance.onstart = () => {
      setIsPlaying(true);
    };

    utterance.onend = () => {
      setIsPlaying(false);
    };

    utterance.onerror = (event) => {
      console.error('Speech synthesis error:', event);
      setIsPlaying(false);
    };

    synthesisRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  };

  const toggleRecording = () => {
    if (!isSpeechSupported) {
      alert('Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari.');
      return;
    }

    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  const startRecording = () => {
    if (!recognitionRef.current) return;
    
    try {
      setIsRecording(true);
      setTranscript('');
      recognitionRef.current.start();
    } catch (error) {
      console.error('Error starting recording:', error);
      setIsRecording(false);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const stopPlaying = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      setIsPlaying(false);
    }
  };

  const replayLastResponse = () => {
    if (lastResponse) {
      speakResponse(lastResponse);
    }
  };

  if (isPending) {
    return (
      <Card className="w-full bg-gradient-to-br from-gray-900 to-black border-amber-500/20">
        <CardContent className="flex items-center justify-center p-8">
          <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
        </CardContent>
      </Card>
    );
  }

  if (!session) {
    return (
      <Card className="w-full bg-gradient-to-br from-gray-900 to-black border-amber-500/20">
        <CardContent className="text-center p-8">
          <Sparkles className="w-12 h-12 mx-auto mb-4 text-amber-400" />
          <p className="text-amber-400">Please log in to use Voice Assistant</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full bg-gradient-to-br from-gray-900 to-black border border-amber-500/20 shadow-2xl backdrop-blur-xl">
      <CardHeader className="border-b border-amber-500/10 bg-black/20">
        <div className="flex items-center justify-between">
          <CardTitle className="text-amber-400 flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-amber-500/50">
              <Volume2 className="w-4 h-4 text-white" />
            </div>
            <div>
              <span className="text-base font-bold">Voice Assistant</span>
              <p className="text-[10px] text-amber-500/60 uppercase font-black">Speech-to-Text AI</p>
            </div>
          </CardTitle>
          {onClose && (
            <Button variant="ghost" size="icon" onClick={onClose} className="text-amber-400 hover:bg-amber-500/10">
              <X className="w-5 h-5" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="p-6 space-y-6">
        {/* Language Selection */}
        <div>
          <label htmlFor="language-select" className="block text-sm font-bold text-amber-300 mb-2 uppercase tracking-wider">
            🌍 Select Language
          </label>
          <select
            id="language-select"
            value={selectedLanguage}
            onChange={(e) => setSelectedLanguage(e.target.value)}
            disabled={isRecording || isLoading}
            className="w-full bg-white/5 border border-amber-500/20 rounded-xl px-4 py-3 text-white focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-amber-500 transition-all disabled:opacity-50"
          >
            {supportedLanguages.map(lang => (
              <option key={lang.code} value={lang.code} className="bg-gray-900">
                {lang.name}
              </option>
            ))}
          </select>
        </div>

        {/* Recording Status */}
        <div className="text-center py-6">
          <div className="inline-flex items-center justify-center w-24 h-24 rounded-full bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-4 border-amber-500/30 mb-4 relative">
            {isRecording && (
              <div className="absolute inset-0 rounded-full border-4 border-red-500 animate-ping"></div>
            )}
            {isRecording ? (
              <MicOff className="w-10 h-10 text-red-500 animate-pulse relative z-10" />
            ) : isLoading ? (
              <Loader2 className="w-10 h-10 text-amber-400 animate-spin relative z-10" />
            ) : (
              <Mic className="w-10 h-10 text-amber-400 relative z-10" />
            )}
          </div>
          
          <div className="space-y-1">
            <p className="text-lg font-bold text-white">
              {isRecording ? '🎤 Listening...' : isLoading ? '⚡ Processing...' : isPlaying ? '🔊 Speaking...' : '👂 Ready to listen'}
            </p>
            <p className="text-xs text-amber-500/60">
              {isRecording ? 'Speak clearly into your microphone' : 'Click the button below to start'}
            </p>
          </div>
        </div>

        {/* Transcript Display */}
        {transcript && (
          <div className="p-4 bg-gradient-to-br from-amber-500/10 to-orange-500/10 rounded-2xl border border-amber-500/20">
            <div className="flex items-start gap-2 mb-2">
              <Sparkles className="w-4 h-4 text-amber-400 mt-0.5" />
              <p className="text-xs font-bold text-amber-400 uppercase tracking-wider">You Said:</p>
            </div>
            <p className="text-white text-sm leading-relaxed">{transcript}</p>
          </div>
        )}

        {/* Last Response */}
        {lastResponse && (
          <div className="p-4 bg-white/5 rounded-2xl border border-green-500/20">
            <div className="flex items-start gap-2 mb-2">
              <Volume2 className="w-4 h-4 text-green-400 mt-0.5" />
              <p className="text-xs font-bold text-green-400 uppercase tracking-wider">AI Response:</p>
            </div>
            <p className="text-amber-100 text-sm leading-relaxed">{lastResponse}</p>
          </div>
        )}

        {/* Browser Support Warning */}
        {!isSpeechSupported && (
          <div className="p-4 bg-red-500/10 rounded-2xl border border-red-500/20">
            <p className="text-red-400 text-sm">
              ⚠️ Speech recognition is not supported in your browser. Please use Chrome, Edge, or Safari for the best experience.
            </p>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex flex-col gap-3 p-6 border-t border-amber-500/10 bg-black/20">
        {/* Main Control Button */}
        <Button
          onClick={toggleRecording}
          disabled={isLoading || !isSpeechSupported}
          className={`w-full font-bold py-4 rounded-xl transition-all shadow-lg text-base ${
            isRecording 
              ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white shadow-red-500/30' 
              : 'bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-black shadow-amber-500/30'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin mr-2" />
              Processing...
            </>
          ) : isRecording ? (
            <>
              <MicOff className="w-5 h-5 mr-2" />
              Stop Recording
            </>
          ) : (
            <>
              <Mic className="w-5 h-5 mr-2" />
              Start Voice Input
            </>
          )}
        </Button>

        {/* Secondary Controls */}
        <div className="flex items-center justify-between w-full gap-2">
          <div className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-500 animate-pulse' : 'bg-gray-500'}`}></div>
            <span className="text-xs text-gray-400 font-medium">
              {isPlaying ? 'Playing response' : isRecording ? 'Recording' : 'Ready'}
            </span>
          </div>

          <div className="flex gap-2">
            {/* Replay Button */}
            <Button
              variant="outline"
              size="sm"
              onClick={replayLastResponse}
              disabled={!lastResponse || isPlaying}
              className="border-amber-500/20 text-amber-400 hover:bg-amber-500/10 disabled:opacity-50"
              title="Replay last response"
            >
              <Volume2 className="w-4 h-4" />
            </Button>

            {/* Stop Playing Button */}
            {isPlaying && (
              <Button
                variant="outline"
                size="sm"
                onClick={stopPlaying}
                className="border-red-500/20 text-red-400 hover:bg-red-500/10"
                title="Stop playing"
              >
                <VolumeX className="w-4 h-4" />
              </Button>
            )}
          </div>
        </div>

        <p className="text-[9px] text-amber-500/30 text-center font-bold mt-2">
          ⚡ Powered by Web Speech API
        </p>
      </CardFooter>
    </Card>
  );
};

export default VoiceAssistant;