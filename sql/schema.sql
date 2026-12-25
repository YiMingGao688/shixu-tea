-- 仅在已确认的本项目专用空库中手工执行。应用不会自动运行此文件。
-- 账号名称在业务层折为小写，唯一索引负责并发注册冲突。
CREATE TABLE tea_account (
  id CHAR(36) NOT NULL COMMENT '服务端分配的用户编号',
  name VARCHAR(24) NOT NULL COMMENT '小写登录名',
  password_hash VARCHAR(100) NOT NULL COMMENT '密码单向摘要',
  diary JSON DEFAULT NULL COMMENT '用户最后一次主动备份的茶事手记',
  PRIMARY KEY (id),
  UNIQUE KEY uk_tea_account_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='时序茶事用户及个人备份';
