import { LogoutOutlined, LockOutlined, UserOutlined, ArrowRightOutlined } from "@ant-design/icons";
import { Button, Space, Typography, Alert, Modal, Form, Input } from "antd";
import { type FormEvent, useEffect, useState } from "react";

import { PlatformSelector } from "../../components/layout/platform-selector";
import { useAuth } from "../../hooks/use-auth";
import { fetchPlatforms } from "../../lib/api";
import { fallbackPlatforms } from "../../lib/platforms";
import type { PlatformMeta } from "../../types";
import { z } from "zod";

const { Title, Text } = Typography;

const credentialsSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, "账号至少 3 个字符")
    .max(80, "账号不能超过 80 个字符"),
  password: z
    .string()
    .min(6, "密码至少 6 个字符")
    .max(128, "密码不能超过 128 个字符"),
  newpassword: z
    .string()
    .min(6, "密码至少 6 个字符")
    .max(128, "密码不能超过 128 个字符"),
});

function errorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function ChangePasswordModal() {
  const auth = useAuth();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showModal = () => {
    setIsModalOpen(true);
  };

  const handleOk = () => {
    setIsModalOpen(false);
  };

  const handleCancel = () => {
    setIsModalOpen(false);
  };
  async function handleSubmit(event?: FormEvent<HTMLFormElement>) {
    if (event) event.preventDefault();
    setError(null);

    const parsed = credentialsSchema.safeParse({ username: auth.user?.username, password: password, newpassword: newPassword});
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "请检查账号和密码。");
      return;
    }

    if (newPassword !== confirmNewPassword) {
      setError("两次输入的新密码不一致。");
      return;
    }

    setIsSubmitting(true);
    try {
      await auth.changePassword(parsed.data);
    } catch (caughtError) {
      setError(
        errorMessage(
          caughtError,
            "账号不存在或密码错误，请检查后重试。"
        )
      );
    } finally {
      setIsSubmitting(false);
      handleOk();
    }
  }
  return (
    <>
      <Button onClick={showModal} icon={<LockOutlined />}>
        修改密码
      </Button>
      <Modal
        title="修改密码"
        closable={{ 'aria-label': 'Change Password' }}
        open={isModalOpen}
        onCancel={handleCancel}
        footer={[]}
      >
        <form onSubmit={handleSubmit}>
              <Form layout="vertical" component="div">
                <Form.Item label="平台账号" style={{ marginBottom: 16 }}>
                  <Input
                    prefix={<UserOutlined />}
                    autoComplete="username"
                    value={auth.user?.username}
                    size="large"
                    disabled
                  />
                </Form.Item>

                <Form.Item label="密码" style={{ marginBottom: 16 }}>
                  <Input.Password
                    prefix={<LockOutlined />}
                    placeholder="请输入当前密码"
                    autoComplete={ "current-password" }
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    size="large"
                  />
                </Form.Item>

                  <Form.Item label="新密码" style={{ marginBottom: 16 }}>
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="请输入新密码"
                      autoComplete="new-password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      size="large"
                    />
                  </Form.Item>

                  <Form.Item label="确认新密码" style={{ marginBottom: 16 }}>
                    <Input.Password
                      prefix={<LockOutlined />}
                      placeholder="请再次输入新密码"
                      autoComplete="new-password"
                      value={confirmNewPassword}
                      onChange={(e) => setConfirmNewPassword(e.target.value)}
                      size="large"
                    />
                  </Form.Item>

                {error && (
                  <Alert
                    message={error}
                    type="error"
                    showIcon
                    style={{ marginBottom: 16 }}
                  />
                )}

                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  loading={isSubmitting}
                  disabled={auth.isChecking}
                  icon={<ArrowRightOutlined />}
                  iconPosition="end"
                >
                  修改密码
                </Button>
              </Form>
            </form>
      </Modal>
    </>
  );
}

export function PlatformSelectPage() {
  const auth = useAuth();
  const [platforms, setPlatforms] = useState<PlatformMeta[]>(fallbackPlatforms);

  useEffect(() => {
    fetchPlatforms().then(setPlatforms);
  }, []);

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "#0a0a0a",
        padding: "48px 40px",
      }}
    >
      <div
        style={{
          maxWidth: 960,
          margin: "0 auto",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            marginBottom: 40,
          }}
        >
          <div>
            <Text
              type="secondary"
              style={{
                fontSize: 12,
                textTransform: "uppercase",
                letterSpacing: 1,
                display: "block",
                marginBottom: 4,
              }}
            >
              Choose Workspace
            </Text>
            <Title level={2} style={{ margin: "0 0 8px" }}>
              选择平台工作区
            </Title>
            <Text type="secondary">
              小红书已开放，其它平台保留扩展入口。
            </Text>
          </div>
          <div
          >
          <ChangePasswordModal />
          <Button
            icon={<LogoutOutlined />}
            onClick={() => void auth.logout()}
          >
            退出登录
          </Button>
          </div>
        </div>

        <PlatformSelector platforms={platforms} />
      </div>
    </div>
  );
}
