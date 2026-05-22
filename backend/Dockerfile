FROM python:3.14-slim

WORKDIR /app

COPY drf_project/requirements.txt .

RUN pip install --no-cache-dir -r requirements.txt

COPY drf_project/ .

ENV PYTHONUNBUFFERED=1

EXPOSE 8000

CMD ["sh", "-c", "python manage.py collectstatic --noinput && python manage.py migrate && gunicorn drf_project.wsgi:application --bind 0.0.0.0:8000"]
