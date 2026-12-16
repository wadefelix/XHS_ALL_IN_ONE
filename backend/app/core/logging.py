from pathlib import Path
from loguru import logger

# 1. 创建logs目录
LOG_DIR = Path('/var/log') / "xhs"
LOG_DIR.mkdir(exist_ok=True)

# 2. 定义格式
DETAIL_FORMAT = '%(asctime)s - %(name)s - %(levelname)s - %(filename)s:%(lineno)d - %(message)s'
SIMPLE_FORMAT = '%(asctime)s - %(levelname)s - %(message)s'


# 3. 配置Logger
def setup_logging():
    logger.add(
        LOG_DIR / "log_{time}.log",  # 日志文件路径，支持时间戳
        format=
        "{time:YYYY-MM-DD HH:mm:ss.SSS} | {level:<8} | {message}",  # 自定义日志格式
        rotation="1 day",  # 每天轮转一次日志文件
        retention="7 days",  # 日志文件保留7天
        level="INFO",  # 最低日志级别为 INFO
        enqueue=True,  # 支持多进程安全写入
        backtrace=True,  # 显示完整异常回溯
        diagnose=True,  # 显示变量值，便于调试
    )


if __name__ == "__main__":
    setup_logging()
