FROM python:3.11-slim

WORKDIR /app

# Copy only the requirements file first to leverage Docker cache
COPY requirements.txt .

# Install dependencies
RUN pip install --no-cache-dir -r requirements.txt

# Copy only the backend source code
COPY main.py .
COPY api ./api
COPY core ./core
COPY models ./models
COPY services ./services
COPY scripts ./scripts

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]