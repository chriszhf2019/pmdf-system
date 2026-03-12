import React, { useState } from 'react';
import { Layout, Menu, Avatar, Dropdown, Button } from 'antd';
import {
  DashboardOutlined,
  CalendarOutlined,
  PlayCircleOutlined,
  FileTextOutlined,
  UserOutlined,
  LogoutOutlined,
} from '@ant-design/icons';
import { useNavigate, useLocation } from 'react-router-dom';

const { Header, Sider, Content } = Layout;

interface MainLayoutProps {
  children: React.ReactNode;
}

const MainLayout: React.FC<MainLayoutProps> = ({ children }) => {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const menuItems = [
    {
      key: '/',
      icon: <DashboardOutlined />,
      label: '仪表盘',
    },
    {
      key: '/activities/planning',
      icon: <CalendarOutlined />,
      label: '活动计划',
    },
    {
      key: '/activities/execution',
      icon: <PlayCircleOutlined />,
      label: '活动执行',
    },
    {
      key: '/activities/feedback',
      icon: <FileTextOutlined />,
      label: '活动反馈',
    },
    {
      key: '/leads',
      icon: <UserOutlined />,
      label: '商机跟进',
    },
  ];

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const userMenu = (
    <Menu>
      <Menu.Item key="logout" icon={<LogoutOutlined />} onClick={handleLogout}>
        退出登录
      </Menu.Item>
    </Menu>
  );

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider collapsible collapsed={collapsed} onCollapse={setCollapsed}>
        <div style={{ height: 64, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: collapsed ? '16px' : '20px', fontWeight: 'bold' }}>
          {collapsed ? 'PM' : 'PMDF 系统'}
        </div>
        <Menu
          theme="dark"
          selectedKeys={[location.pathname]}
          mode="inline"
          items={menuItems}
          onClick={({ key }) => navigate(key)}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
          <div style={{ fontSize: '18px', fontWeight: 'bold' }}>
            {menuItems.find(item => item.key === location.pathname)?.label || 'PMDF 管理系统'}
          </div>
          <Dropdown overlay={userMenu} placement="bottomRight">
            <Button type="text" icon={<Avatar icon={<UserOutlined />} />}>
              {JSON.parse(localStorage.getItem('user') || '{}')?.name || '用户'}
            </Button>
          </Dropdown>
        </Header>
        <Content style={{ margin: '24px 16px', padding: 24, background: '#fff', borderRadius: 8, minHeight: 280 }}>
          {children}
        </Content>
      </Layout>
    </Layout>
  );
};

export default MainLayout;