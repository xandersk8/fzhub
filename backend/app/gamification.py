from . import models

def calculate_level(xp: int) -> int:
    return 1 + (xp // 1000)

def get_title(level: int) -> str:
    if level < 5: return "Piloto Estreante"
    if level < 10: return "Entusiasta de Trackday"
    if level < 20: return "Piloto Amador Avançado"
    if level < 35: return "Profissional do Asfalto"
    if level < 50: return "Lenda das Pistas"
    return "Mestre da Telemetria"

def add_xp(user: models.User, amount: int, db):
    user.xp += amount
    new_level = calculate_level(user.xp)
    if new_level > user.level:
        user.level = new_level
        user.title = get_title(new_level)
        # Create level up notification
        db.add(models.Notification(
            user_id=user.id,
            title="🆙 LEVEL UP!",
            content=f"Parabéns! Você alcançou o nível {new_level} e agora é '{user.title}'!"
        ))
