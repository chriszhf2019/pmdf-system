import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  DatePicker,
  Space,
  Tag,
  message,
  Tabs,
  Card,
  Row,
  Col,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, CheckOutlined, CloseOutlined } from '@ant-design/icons';
import { activityAPI } from '../services/api';
import { MarketActivity, AnnualPlan, QuarterlyPlan } from '../types';
import dayjs from 'dayjs';

const { Option } = Select;
const { TextArea } = Input;

const ActivityPlanning: React.FC = () => {
  const [activities, setActivities] = useState<MarketActivity[]>([]);
  const [annualPlans, setAnnualPlans] = useState<AnnualPlan[]>([]);
  const [quarterlyPlans, setQuarterlyPlans] = useState<QuarterlyPlan[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'activity' | 'annual' | 'quarterly'>('activity');
  const [editingItem, setEditingItem] = useState<any>(null);
  const [form] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [activitiesRes, annualRes, quarterlyRes] = await Promise.all([
        activityAPI.getActivities(),
        activityAPI.getAnnualPlans(),
        activityAPI.getQuarterlyPlans(),
      ]);
      setActivities(activitiesRes.activities || []);
      setAnnualPlans(annualRes.plans || []);
      setQuarterlyPlans(quarterlyRes.plans || []);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = (type: 'activity' | 'annual' | 'quarterly') => {
    setModalType(type);
    setEditingItem(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (item: any, type: 'activity' | 'annual' | 'quarterly') => {
    setModalType(type);
    setEditingItem(item);
    form.setFieldsValue({
      ...item,
      plannedStartDate: item.plannedStartDate ? dayjs(item.plannedStartDate) : undefined,
      plannedEndDate: item.plannedEndDate ? dayjs(item.plannedEndDate) : undefined,
    });
    setModalVisible(true);
  };

  const handleSubmit = async (values: any) => {
    try {
      if (modalType === 'activity') {
        const data = {
          ...values,
          plannedStartDate: values.plannedStartDate?.toISOString(),
          plannedEndDate: values.plannedEndDate?.toISOString(),
        };
        if (editingItem) {
          await activityAPI.updateActivity(editingItem._id, data);
          message.success('活动更新成功');
        } else {
          await activityAPI.createActivity(data);
          message.success('活动创建成功');
        }
      } else if (modalType === 'annual') {
        if (editingItem) {
          message.success('年度规划更新成功');
        } else {
          await activityAPI.createAnnualPlan(values);
          message.success('年度规划创建成功');
        }
      } else if (modalType === 'quarterly') {
        if (editingItem) {
          message.success('季度规划更新成功');
        } else {
          await activityAPI.createQuarterlyPlan(values);
          message.success('季度规划创建成功');
        }
      }
      setModalVisible(false);
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleApprove = async (id: string, approved: boolean) => {
    try {
      await activityAPI.approveActivity(id, approved);
      message.success(approved ? '活动已批准' : '活动已拒绝');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleStart = async (id: string) => {
    try {
      await activityAPI.startActivity(id, { actualStartDate: new Date().toISOString() });
      message.success('活动已开始');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const getStatusTag = (status: string) => {
    const statusMap: any = {
      PLANNING: { color: 'default', text: '规划中' },
      PENDING_APPROVAL: { color: 'processing', text: '待审批' },
      APPROVED: { color: 'success', text: '已批准' },
      IN_PROGRESS: { color: 'warning', text: '执行中' },
      COMPLETED: { color: 'success', text: '已完成' },
      CANCELLED: { color: 'error', text: '已取消' },
    };
    const statusInfo = statusMap[status] || { color: 'default', text: status };
    return <Tag color={statusInfo.color}>{statusInfo.text}</Tag>;
  };

  const activityColumns = [
    { title: '活动名称', dataIndex: 'name', key: 'name' },
    { title: '类型', dataIndex: 'type', key: 'type' },
    { title: '区域', dataIndex: 'region', key: 'region' },
    { title: '预算', dataIndex: 'budget', key: 'budget', render: (value: number) => `¥${value.toLocaleString()}` },
    { title: '计划开始日期', dataIndex: 'plannedStartDate', key: 'plannedStartDate', render: (date: string) => dayjs(date).format('YYYY-MM-DD') },
    { title: '计划结束日期', dataIndex: 'plannedEndDate', key: 'plannedEndDate', render: (date: string) => dayjs(date).format('YYYY-MM-DD') },
    { title: '状态', dataIndex: 'status', key: 'status', render: getStatusTag },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: MarketActivity) => (
        <Space>
          <Button icon={<EditOutlined />} size="small" onClick={() => handleEdit(record, 'activity')}>
            编辑
          </Button>
          {record.status === 'PENDING_APPROVAL' && (
            <>
              <Button icon={<CheckOutlined />} size="small" type="primary" onClick={() => handleApprove(record._id, true)}>
                批准
              </Button>
              <Button icon={<CloseOutlined />} size="small" danger onClick={() => handleApprove(record._id, false)}>
                拒绝
              </Button>
            </>
          )}
          {record.status === 'APPROVED' && (
            <Button size="small" type="primary" onClick={() => handleStart(record._id)}>
              开始执行
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const renderAnnualPlanForm = () => (
    <>
      <Form.Item name="year" label="年份" rules={[{ required: true }]}>
        <InputNumber style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item name="totalBudget" label="总预算" rules={[{ required: true }]}>
        <InputNumber style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item name="strategicDirection" label="战略方向" rules={[{ required: true }]}>
        <TextArea rows={4} />
      </Form.Item>
    </>
  );

  const renderQuarterlyPlanForm = () => (
    <>
      <Form.Item name="annualPlanId" label="年度规划" rules={[{ required: true }]}>
        <Select>
          {annualPlans.map((plan) => (
            <Option key={plan._id} value={plan._id}>
              {plan.year}年度规划
            </Option>
          ))}
        </Select>
      </Form.Item>
      <Form.Item name="year" label="年份" rules={[{ required: true }]}>
        <InputNumber style={{ width: '100%' }} />
      </Form.Item>
      <Form.Item name="quarter" label="季度" rules={[{ required: true }]}>
        <Select>
          <Option value={1}>第一季度</Option>
          <Option value={2}>第二季度</Option>
          <Option value={3}>第三季度</Option>
          <Option value={4}>第四季度</Option>
        </Select>
      </Form.Item>
      <Form.Item name="totalBudget" label="总预算" rules={[{ required: true }]}>
        <InputNumber style={{ width: '100%' }} />
      </Form.Item>
    </>
  );

  const renderActivityForm = () => (
    <>
      <Form.Item name="name" label="活动名称" rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      <Form.Item name="type" label="活动类型" rules={[{ required: true }]}>
        <Select>
          <Option value="seminar">研讨会</Option>
          <Option value="exhibition">展览</Option>
          <Option value="roadshow">路演</Option>
          <Option value="webinar">网络研讨会</Option>
          <Option value="other">其他</Option>
        </Select>
      </Form.Item>
      <Form.Item name="description" label="活动描述" rules={[{ required: true }]}>
        <TextArea rows={4} />
      </Form.Item>
      <Form.Item name="quarterlyPlanId" label="季度规划" rules={[{ required: true }]}>
        <Select>
          {quarterlyPlans.map((plan) => (
            <Option key={plan._id} value={plan._id}>
              {plan.year}年第{plan.quarter}季度
            </Option>
          ))}
        </Select>
      </Form.Item>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="year" label="年份" rules={[{ required: true }]}>
            <InputNumber style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="quarter" label="季度" rules={[{ required: true }]}>
            <Select>
              <Option value={1}>第一季度</Option>
              <Option value={2}>第二季度</Option>
              <Option value={3}>第三季度</Option>
              <Option value={4}>第四季度</Option>
            </Select>
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name="region" label="区域" rules={[{ required: true }]}>
        <Input />
      </Form.Item>
      <Form.Item name="product" label="产品/方案">
        <Input />
      </Form.Item>
      <Form.Item name="budget" label="预算" rules={[{ required: true }]}>
        <InputNumber style={{ width: '100%' }} />
      </Form.Item>
      <Row gutter={16}>
        <Col span={12}>
          <Form.Item name="plannedStartDate" label="计划开始日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Col>
        <Col span={12}>
          <Form.Item name="plannedEndDate" label="计划结束日期" rules={[{ required: true }]}>
            <DatePicker style={{ width: '100%' }} />
          </Form.Item>
        </Col>
      </Row>
      <Form.Item name="location" label="地点">
        <Input />
      </Form.Item>
    </>
  );

  return (
    <div>
      <Tabs
        defaultActiveKey="activities"
        items={[
          {
            key: 'activities',
            label: '市场活动',
            children: (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => handleCreate('activity')}>
                    创建活动
                  </Button>
                </div>
                <Table
                  columns={activityColumns}
                  dataSource={activities}
                  rowKey="_id"
                  loading={loading}
                />
              </div>
            ),
          },
          {
            key: 'annual',
            label: '年度规划',
            children: (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => handleCreate('annual')}>
                    创建年度规划
                  </Button>
                </div>
                <Table
                  columns={[
                    { title: '年份', dataIndex: 'year', key: 'year' },
                    { title: '总预算', dataIndex: 'totalBudget', key: 'totalBudget', render: (value: number) => `¥${value.toLocaleString()}` },
                    { title: '战略方向', dataIndex: 'strategicDirection', key: 'strategicDirection' },
                    { title: '状态', dataIndex: 'status', key: 'status', render: (status: string) => <Tag color={status === 'ACTIVE' ? 'success' : 'default'}>{status}</Tag> },
                    {
                      title: '操作',
                      key: 'actions',
                      render: (_: any, record: AnnualPlan) => (
                        <Button icon={<EditOutlined />} size="small" onClick={() => handleEdit(record, 'annual')}>
                          编辑
                        </Button>
                      ),
                    },
                  ]}
                  dataSource={annualPlans}
                  rowKey="_id"
                  loading={loading}
                />
              </div>
            ),
          },
          {
            key: 'quarterly',
            label: '季度规划',
            children: (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => handleCreate('quarterly')}>
                    创建季度规划
                  </Button>
                </div>
                <Table
                  columns={[
                    { title: '年份', dataIndex: 'year', key: 'year' },
                    { title: '季度', dataIndex: 'quarter', key: 'quarter', render: (q: number) => `第${q}季度` },
                    { title: '总预算', dataIndex: 'totalBudget', key: 'totalBudget', render: (value: number) => `¥${value.toLocaleString()}` },
                    { title: '状态', dataIndex: 'status', key: 'status', render: (status: string) => <Tag color={status === 'ACTIVE' ? 'success' : 'default'}>{status}</Tag> },
                    {
                      title: '操作',
                      key: 'actions',
                      render: (_: any, record: QuarterlyPlan) => (
                        <Button icon={<EditOutlined />} size="small" onClick={() => handleEdit(record, 'quarterly')}>
                          编辑
                        </Button>
                      ),
                    },
                  ]}
                  dataSource={quarterlyPlans}
                  rowKey="_id"
                  loading={loading}
                />
              </div>
            ),
          },
        ]}
      />

      <Modal
        title={editingItem ? '编辑' : '创建'}
        open={modalVisible}
        onCancel={() => setModalVisible(false)}
        onOk={() => form.submit()}
        width={800}
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit}>
          {modalType === 'activity' && renderActivityForm()}
          {modalType === 'annual' && renderAnnualPlanForm()}
          {modalType === 'quarterly' && renderQuarterlyPlanForm()}
        </Form>
      </Modal>
    </div>
  );
};

export default ActivityPlanning;