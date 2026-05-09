#!/usr/bin/env python3
"""
Whisper транскрипция с поддержкой GPU (CUDA)
Оптимизировано для RTX 4070 Ti
"""

import sys
import json
import warnings
import torch
import whisper
import os
from pathlib import Path

# Подавляем предупреждения
warnings.filterwarnings("ignore")

# Устанавливаем правильные пути для кеша (кроссплатформенно)
_cache_dir = os.path.join(os.path.expanduser('~'), '.cache')
os.environ['XDG_CACHE_HOME'] = _cache_dir

def check_gpu_support():
    """Проверка доступности CUDA"""
    print(f"PyTorch CUDA available: {torch.cuda.is_available()}", file=sys.stderr)
    print(f"CUDA device count: {torch.cuda.device_count()}", file=sys.stderr)
    
    if torch.cuda.is_available():
        gpu_name = torch.cuda.get_device_name(0)
        gpu_memory = torch.cuda.get_device_properties(0).total_memory / 1024**3
        print(f"GPU: {gpu_name} ({gpu_memory:.1f} GB)", file=sys.stderr)
        return {
            "available": True,
            "name": gpu_name,
            "memory_gb": round(gpu_memory, 1),
            "device_count": torch.cuda.device_count()
        }
    
    print("CUDA не обнаружен, используем CPU", file=sys.stderr)
    return {"available": False, "name": "CPU", "memory_gb": 0, "device_count": 0}

def transcribe_audio(audio_path: str, model_size: str = "turbo", language: str = "ru", 
                    temperature: float = 0.2, compression_ratio_threshold: float = 2.6,
                    logprob_threshold: float = -1.0, no_speech_threshold: float = 0.4,
                    condition_on_previous_text: bool = False, initial_prompt: str = "Это аудиозапись на русском языке, с терминами из программирования. Пожалуйста, транскрибируй текст точно и аккуратно."):
    # Импорты для функции
    import sys
    """
    Транскрипция аудио с использованием Whisper
    
    Args:
        audio_path: Путь к аудиофайлу
        model_size: Размер модели (tiny, base, small, medium, large)
        language: Язык для транскрипции
    """
    try:
        # Проверяем GPU
        gpu_info = check_gpu_support()
        device = "cuda" if gpu_info["available"] else "cpu"
        
        # Проверяем права доступа к кешу
        cache_dir = Path(os.path.join(os.path.expanduser('~'), '.cache', 'whisper'))
        cache_dir.mkdir(parents=True, exist_ok=True)
        
        # Устанавливаем правильные права доступа
        try:
            os.chmod(cache_dir, 0o755)
            # Проверяем и исправляем права для всех файлов в кеше
            for item in cache_dir.rglob('*'):
                if item.is_file():
                    os.chmod(item, 0o644)
                elif item.is_dir():
                    os.chmod(item, 0o755)
        except Exception as e:
            print(f"Предупреждение: не удалось установить права доступа: {e}", file=sys.stderr)
        
        print(f"Кеш директория: {cache_dir}", file=sys.stderr)
        print(f"Доступ к кешу: {os.access(cache_dir, os.R_OK | os.W_OK)}", file=sys.stderr)
        
        # Устанавливаем переменную окружения для Whisper
        os.environ['WHISPER_CACHE_DIR'] = str(cache_dir)
        
        # Загружаем модель
        print(f"Загрузка модели {model_size} на устройство: {device}", file=sys.stderr)
        # Убираем начальные проценты, чтобы не мешать реальному прогрессу Whisper
        if gpu_info["available"]:
            print(f"GPU: {gpu_info['name']} ({gpu_info['memory_gb']} GB)", file=sys.stderr)
        
        # Дополнительная проверка прав доступа перед загрузкой модели
        try:
            # Проверяем, можем ли мы создать временный файл в кеше
            test_file = cache_dir / "test_write.tmp"
            test_file.write_text("test")
            test_file.unlink()
            print("Права записи в кеш подтверждены", file=sys.stderr)
        except Exception as e:
            print(f"Ошибка записи в кеш: {e}", file=sys.stderr)
            # Пытаемся исправить права еще раз
            try:
                os.chmod(cache_dir, 0o777)
                print("Права доступа к кешу исправлены", file=sys.stderr)
            except Exception as fix_error:
                print(f"Не удалось исправить права доступа: {fix_error}", file=sys.stderr)
        
        model = whisper.load_model(model_size, device=device)
        print("Модель загружена, начинаем транскрипцию", file=sys.stderr)
        
        # Предобработка аудио для улучшения качества
        import librosa
        import soundfile as sf
        import tempfile
        
        # Загружаем аудио с нормализацией
        audio_data, sample_rate = librosa.load(audio_path, sr=16000, mono=True)
        
        # Нормализуем громкость
        audio_data = librosa.util.normalize(audio_data)
        
        # Создаем временный файл с обработанным аудио
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as temp_file:
            sf.write(temp_file.name, audio_data, sample_rate)
            processed_audio_path = temp_file.name
        
        # Устанавливаем параметры для транскрипции (оптимизированы против повторений)
        decode_options = {
            "language": language,
            "task": "transcribe",
            "fp16": torch.cuda.is_available(),  # FP16 только для GPU
            "verbose": False,
            # Параметры для настройки качества (оптимизированы против повторений)
            "temperature": temperature,
            "compression_ratio_threshold": compression_ratio_threshold,
            "logprob_threshold": logprob_threshold,
            "no_speech_threshold": no_speech_threshold,
            "condition_on_previous_text": condition_on_previous_text,  # False для избежания повторений
            "initial_prompt": initial_prompt if initial_prompt else None,
            "word_timestamps": False,  # Отключаем для ускорения
            "best_of": 1,  # Один проход для избежания повторений
            "beam_size": 1  # Один луч для избежания повторений
        }
        
        # Транскрипция
        print(f"Начинаем транскрипцию файла: {audio_path}", file=sys.stderr)
        
        # Создаем кастомный callback для перехвата прогресса в реальном времени
        class ProgressCallback:
            def __init__(self):
                self.last_progress = 0
            
            def __call__(self, d):
                # d содержит информацию о прогрессе
                if hasattr(d, 'progress') and d.progress is not None:
                    # Используем реальный прогресс Whisper (0-100%)
                    whisper_progress = int(d.progress * 100)
                    
                    # Отправляем обновление только если прогресс изменился и не является тестовым значением
                    if whisper_progress != self.last_progress and whisper_progress not in [10, 30]:
                        print(f"PROGRESS:{whisper_progress}", file=sys.stderr)
                        self.last_progress = whisper_progress
        
        # Добавляем callback в параметры
        decode_options['progress_callback'] = ProgressCallback()
        
        try:
            result = model.transcribe(processed_audio_path, **decode_options)
        except Exception as e:
            # Если callback не поддерживается, используем старый метод
            print(f"Callback не поддерживается, используем fallback: {e}", file=sys.stderr)
            
            # Перехватываем прогресс Whisper через stdout
            from contextlib import redirect_stdout
            from io import StringIO
            
            old_stdout = sys.stdout
            sys.stdout = StringIO()
            
            try:
                # Убираем callback из параметров
                decode_options.pop('progress_callback', None)
                result = model.transcribe(processed_audio_path, **decode_options)
                
                # Получаем вывод Whisper
                whisper_output = sys.stdout.getvalue()
                
                # Парсим прогресс из вывода Whisper
                import re
                progress_matches = re.findall(r'(\d+)%', whisper_output)
                if progress_matches:
                    # Берем последний найденный прогресс
                    last_progress = int(progress_matches[-1])
                    # Игнорируем тестовые значения (10%, 30%) и отправляем только реальный прогресс
                    if last_progress not in [10, 30]:
                        print(f"PROGRESS:{last_progress}", file=sys.stderr)
                
            finally:
                # Восстанавливаем stdout
                sys.stdout = old_stdout
            
        print("Транскрипция завершена, обрабатываем результат", file=sys.stderr)
        
        # Удаляем временный файл
        try:
            os.unlink(processed_audio_path)
        except Exception as e:
            print(f"Не удалось удалить временный файл: {e}", file=sys.stderr)
        
        # Подготавливаем результат с фильтрацией
        segments = []
        total_confidence = 0
        
        for segment in result.get("segments", []):
            text = segment["text"].strip()
            
            # Фильтруем сегменты с нежелательными языками
            if language == "ru":
                # Проверяем процент кириллических символов
                cyrillic_chars = sum(1 for char in text if '\u0400' <= char <= '\u04FF')
                total_chars = len([char for char in text if char.isalpha()])
                
                # Если менее 50% кириллицы, пропускаем сегмент
                if total_chars > 0 and (cyrillic_chars / total_chars) < 0.5:
                    print(f"Фильтруем сегмент (мало кириллицы): {text}", file=sys.stderr)
                    continue
                
                # Фильтруем сегменты с большим количеством английских слов
                english_words = sum(1 for word in text.split() if word.isascii() and word.isalpha())
                total_words = len([word for word in text.split() if word.isalpha()])
                
                if total_words > 0 and (english_words / total_words) > 0.7:
                    print(f"Фильтруем сегмент (много английского): {text}", file=sys.stderr)
                    continue
            
            segment_data = {
                "start": segment["start"],
                "end": segment["end"],
                "text": text,
                "confidence": getattr(segment, 'avg_logprob', None)
            }
            segments.append(segment_data)
            if segment_data["confidence"]:
                total_confidence += segment_data["confidence"]
        
        # Вычисляем среднюю уверенность
        avg_confidence = total_confidence / len(segments) if segments else 0
        
        output = {
            "text": result["text"].strip(),
            "segments": segments,
            "confidence": avg_confidence,
            "language": result.get("language", language),
            "gpu_used": gpu_info["available"],
            "device_info": gpu_info
        }
        
        # Выводим результат как JSON
        print(json.dumps(output, ensure_ascii=False, indent=2))
        
    except Exception as e:
        print(f"Ошибка транскрипции: {str(e)}", file=sys.stderr)
        error_output = {
            "error": str(e),
            "text": "",
            "segments": [],
            "confidence": 0,
            "gpu_used": False
        }
        print(json.dumps(error_output, ensure_ascii=False))
        # Не используем sys.exit(1) чтобы не прерывать процесс

def main():
    """Главная функция"""
    if len(sys.argv) < 4:
        print("Использование: python whisper_transcribe.py <audio_path> <model> <language> [transcription_params_json]", file=sys.stderr)
        sys.exit(1)
    
    audio_path = sys.argv[1]
    model_size = sys.argv[2]
    language = sys.argv[3]
    
    # Параметры с значениями по умолчанию (оптимизированы для лучшего качества)
    temperature = 0.2
    compression_ratio_threshold = 2.6
    logprob_threshold = -1.0
    no_speech_threshold = 0.4
    condition_on_previous_text = False  # Отключаем для избежания повторений
    initial_prompt = "Это аудиозапись на русском языке, с терминами из программирования. Пожалуйста, транскрибируй текст точно и аккуратно."
    
    # Обрабатываем параметры как отдельные аргументы
    if len(sys.argv) > 4:
        try:
            temperature = float(sys.argv[4])
        except (ValueError, IndexError):
            pass
    
    if len(sys.argv) > 5:
        try:
            compression_ratio_threshold = float(sys.argv[5])
        except (ValueError, IndexError):
            pass
    
    if len(sys.argv) > 6:
        try:
            logprob_threshold = float(sys.argv[6])
        except (ValueError, IndexError):
            pass
    
    if len(sys.argv) > 7:
        try:
            no_speech_threshold = float(sys.argv[7])
        except (ValueError, IndexError):
            pass
    
    if len(sys.argv) > 8:
        try:
            condition_on_previous_text = sys.argv[8].lower() == 'true'
        except (ValueError, IndexError):
            pass
    
    if len(sys.argv) > 9:
        try:
            initial_prompt = sys.argv[9] if sys.argv[9] else None
        except (ValueError, IndexError):
            pass
    
    print(f"Параметры транскрипции: temperature={temperature}, compression_ratio_threshold={compression_ratio_threshold}, logprob_threshold={logprob_threshold}, no_speech_threshold={no_speech_threshold}, condition_on_previous_text={condition_on_previous_text}, initial_prompt={initial_prompt}", file=sys.stderr)
    
    # Проверяем существование файла
    if not Path(audio_path).exists():
        error_output = {
            "error": f"Файл не найден: {audio_path}",
            "text": "",
            "segments": [],
            "confidence": 0,
            "gpu_used": False
        }
        print(json.dumps(error_output, ensure_ascii=False))
        return
    
    transcribe_audio(audio_path, model_size, language, temperature, compression_ratio_threshold,
                    logprob_threshold, no_speech_threshold, condition_on_previous_text, initial_prompt)

if __name__ == "__main__":
    main()
