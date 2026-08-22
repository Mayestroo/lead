"use client";

import React from "react";
import { AntdRegistry } from "@ant-design/nextjs-registry";
import { ConfigProvider, theme } from "antd";

export function AntdProvider({ children }: { children: React.ReactNode }) {
  return (
    <AntdRegistry>
      <ConfigProvider
        theme={{
          algorithm: theme.darkAlgorithm,
          token: {
            colorPrimary: "#3b82f6",
            colorInfo: "#06b6d4",
            colorSuccess: "#10b981",
            colorWarning: "#f59e0b",
            colorError: "#f43f5e",
            colorBgBase: "#090d16",
            colorBgContainer: "#111827",
            colorBgElevated: "#1e293b",
            colorBorder: "#1e293b",
            colorBorderSecondary: "#334155",
            colorText: "#f8fafc",
            colorTextSecondary: "#94a3b8",
            borderRadius: 12,
            fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif"
          },
          components: {
            Table: {
              headerBg: "#111827",
              headerColor: "#94a3b8",
              rowHoverBg: "rgba(59, 130, 246, 0.08)",
              borderColor: "#1e293b"
            },
            Drawer: {
              colorBgElevated: "#090d16"
            },
            Modal: {
              colorBgElevated: "#111827"
            },
            Button: {
              borderRadius: 10,
              fontWeight: 600
            },
            Input: {
              colorBgContainer: "#090d16",
              colorBorder: "#334155"
            },
            Select: {
              colorBgContainer: "#090d16",
              colorBorder: "#334155"
            }
          }
        }}
      >
        {children}
      </ConfigProvider>
    </AntdRegistry>
  );
}
