from flask_login import LoginManager
from flask_migrate import Migrate
from flask_sqlalchemy import SQLAlchemy
from celery import Celery, Task
from flask import Flask
from flask_mail import Mail
from flask_caching import Cache

login_manager = LoginManager()

migrate = Migrate()

db = SQLAlchemy()

mail = Mail()

cache = Cache()

@login_manager.unauthorized_handler
def unauthorized():
    return {'error' : 'Unauthorized'}, 401


def celery_init_app(app: Flask) -> Celery:
    class FlaskTask(Task):
        def __call__(self, *args: object, **kwargs: object) -> object:
            with app.app_context():
                return self.run(*args, **kwargs)

    celery_app = Celery(app.name, task_cls=FlaskTask)
    celery_app.config_from_object(app.config["CELERY"])
    celery_app.set_default()
    app.extensions["celery"] = celery_app
    return celery_app