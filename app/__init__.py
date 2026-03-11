from flask import Flask
from config import Config
from app.extensions import *

def create_app(config_class = Config):
    app = Flask(__name__)
    app.config.from_object(config_class)

    db.init_app(app)
    login_manager.init_app(app)
    migrate.init_app(app, db)
    mail.init_app(app)
    celery_init_app(app)
    cache.init_app(app)

    from app.api.auth import auth_bp
    from app.api.main import main_bp
    from app.api.admin import admin_bp
    from app.api.company import company_bp
    from app.api.student import student_bp


    app.register_blueprint(auth_bp)
    app.register_blueprint(main_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(company_bp)
    app.register_blueprint(student_bp)

    return app