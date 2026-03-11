import os
from celery.schedules import crontab

basedir = os.path.abspath(os.path.dirname(__file__))

class Config(object):
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'you-will-never-guess'
    
    SQLALCHEMY_DATABASE_URI = 'sqlite:///' + os.path.join(basedir, 'app.db')
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    CELERY = {
        'broker_url' : 'redis://localhost:6379',
        'result_backend' : 'redis://localhost:6379',
        'beat_schedule' : {
            'daily-reminder-job' : {
                'task' : 'app.tasks.send_daily_reminders',
                'schedule' : crontab(hour = 9, minute = 0)
            },
            'monthly-admin-report' : {
                'task' : 'app.tasks.send_monthly_report',
                'schedule' : crontab(day_of_month = 1, hour = 8, minute = 0)
            }
        }
    }

    MAIL_SERVER = 'sandbox.smtp.mailtrap.io'
    MAIL_PORT = 2525
    MAIL_USE_TLS = True
    MAIL_USERNAME = 'b8dfb31cbf983a'
    MAIL_PASSWORD = 'b65504e1a7bbab'
    MAIL_DEFAULT_SENDER = 'noreply@placementportal.com'

    CACHE_TYPE = "RedisCache"
    CACHE_REDIS_URL = "redis://localhost:6379/1"
    CACHE_DEFAULT_TIMEOUT = 300