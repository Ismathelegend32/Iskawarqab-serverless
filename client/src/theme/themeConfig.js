import { theme } from 'antd';

export const emeraldZenithTheme = {
  algorithm: theme.darkAlgorithm,
  token: {
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    colorPrimary: '#4ade80',
    colorLink: '#4ade80',
    colorLinkHover: '#6bfb9a',
    colorSuccess: '#22c55e',
    colorWarning: '#ffb47f',
    colorError: '#ffb4ab',
    colorInfo: '#6bfb9a',
    
    colorBgBase: '#0e150f',
    colorBgContainer: '#132A1C',
    colorBgElevated: '#1a211b',
    colorBgLayout: '#0e150f',
    colorBgSpotlight: '#242c25',

    colorBorder: '#234532',
    colorBorderSecondary: '#1a211b',

    colorText: '#dde5da',
    colorTextHeading: '#ffffff',
    colorTextSecondary: '#bccabb',
    colorTextTertiary: '#869486',

    borderRadius: 12,
    borderRadiusLG: 18,
    borderRadiusSM: 8,

    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
  },
  components: {
    Button: {
      colorPrimary: '#4ade80',
      colorPrimaryHover: '#6bfb9a',
      colorPrimaryActive: '#1ca64d',
      colorTextLightSolid: '#06110c',
      fontWeight: 600,
      borderRadius: 12,
    },
    Card: {
      colorBgContainer: '#132A1C',
      colorBorderSecondary: '#234532',
      borderRadiusLG: 18,
    },
    Table: {
      colorBgContainer: '#132A1C',
      colorHeaderBg: '#1a211b',
      colorHeaderCell: '#dde5da',
      colorRowHover: '#1a211b',
      colorBorderSecondary: '#234532',
    },
    Modal: {
      colorBgElevated: '#132A1C',
      colorBorderSecondary: '#234532',
      borderRadiusLG: 20,
    },
    Input: {
      colorBgContainer: '#0e150f',
      colorBorder: '#234532',
      colorTextPlaceholder: '#869486',
    },
    Select: {
      colorBgContainer: '#0e150f',
      colorBorder: '#234532',
      colorBgElevated: '#132A1C',
    },
    Menu: {
      colorItemBg: 'transparent',
      colorItemBgSelected: 'rgba(74, 222, 128, 0.15)',
      colorItemTextSelected: '#4ade80',
      colorItemTextHover: '#6bfb9a',
      colorItemBgHover: 'rgba(74, 222, 128, 0.08)',
    },
  },
};
