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
  Card,
  Row,
  Col,
  Tabs,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, EyeOutlined, CommentOutlined } from '@ant-design/icons';
import { leadAPI } from '../services/api';
import { Lead, LeadFollowUp } from '../types';
import ReactECharts from 'echarts-for-react';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;

const LeadManagement: React.FC = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);
  const [followUps, setFollowUps] = useState<LeadFollowUp[]>([]);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [followUpModalVisible, setFollowUpModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [form] = Form.useForm();
  const [followUpForm] = Form.useForm();

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [leadsRes, analyticsRes] = await Promise.all([
        leadAPI.getLeads(),
        leadAPI.getAnalytics(),
      ]);
      setLeads(leadsRes.leads || []);
      setAnalytics(analyticsRes);
    } catch (error) {
      console.error('Failed to fetch data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateLead = async (values: any) => {
    try {
      await leadAPI.createLead(values);
      message.success('商机创建成功');
      setModalVisible(false);
      form.resetFields();
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleUpdateLead = async (values: any) => {
    try {
      await leadAPI.updateLead(editingLead!._id, values);
      message.success('商机更新成功');
      setModalVisible(false);
      setEditingLead(null);
      form.resetFields();
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleDeleteLead = async (id: string) => {
    try {
      await leadAPI.deleteLead(id);
      message.success('商机删除成功');
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleViewLead = async (lead: Lead) => {
    setSelectedLead(lead);
    try {
      const response = await leadAPI.getFollowUps(lead._id);
      setFollowUps(response.followUps || []);
      setDetailModalVisible(true);
    } catch (error) {
      console.error('Failed to fetch follow-ups:', error);
    }
  };

  const handleCreateFollowUp = async (values: any) => {
    try {
      const data = {
        ...values,
        leadId: selectedLead?._id,
        followUpDate: values.followUpDate?.toISOString(),
        nextFollowUpDate: values.nextFollowUpDate?.toISOString(),
      };
      await leadAPI.createFollowUp(data);
      message.success('跟进记录创建成功');
      setFollowUpModalVisible(false);
      followUpForm.resetFields();
      if (selectedLead) {
        handleViewLead(selectedLead);
      }
      fetchData();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const getStageTag = (stage: string) => {
    const stageMap: any = {
      NEW: { color: 'default', text: '新商机' },
      QUALIFIED: { color: 'processing', text: '已确认' },
      PROPOSAL: { color: 'warning', text: '方案中' },
      NEGOTIATION: { color: 'orange', text: '谈判中' },
      WON: { color: 'success', text: '已成交' },
      LOST: { color: 'error', text: '已流失' },
    };
    const stageInfo = stageMap[stage] || { color: 'default', text: stage };
    return <Tag color={stageInfo.color}>{stageInfo.text}</Tag>;
  };

  const getPriorityTag = (priority: string) => {
    const priorityMap: any = {
      LOW: { color: 'default', text: '低' },
      MEDIUM: { color: 'processing', text: '中' },
      HIGH: { color: 'warning', text: '高' },
      URGENT: { color: 'error', text: '紧急' },
    };
    const priorityInfo = priorityMap[priority] || { color: 'default', text: priority };
    return <Tag color={priorityInfo.color}>{priorityInfo.text}</Tag>;
  };

  const leadColumns = [
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName' },
    { title: '公司名称', dataIndex: 'companyName', key: 'companyName' },
    { title: '联系人', dataIndex: 'contactPerson', key: 'contactPerson' },
    { title: '电话', dataIndex: 'phone', key: 'phone' },
    { title: '预估价值', dataIndex: 'estimatedValue', key: 'estimatedValue', render: (value: number) => `¥${value.toLocaleString()}` },
    { title: '阶段', dataIndex: 'stage', key: 'stage', render: getStageTag },
    { title: '优先级', dataIndex: 'priority', key: 'priority', render: getPriorityTag },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: Lead) => (
        <Space>
          <Button icon={<EyeOutlined />} size="small" onClick={() => handleViewLead(record)}>
            查看
          </Button>
          <Button icon={<EditOutlined />} size="small" onClick={() => { setEditingLead(record); form.setFieldsValue(record); setModalVisible(true); }}>
            编辑
          </Button>
          <Button icon={<DeleteOutlined />} size="small" danger onClick={() => handleDeleteLead(record._id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  const followUpColumns = [
    { title: '跟进日期', dataIndex: 'followUpDate', key: 'followUpDate', render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm') },
    { title: '类型', dataIndex: 'followUpType', key: 'followUpType', render: (type: string) => <Tag>{type}</Tag> },
    { title: '备注', dataIndex: 'notes', key: 'notes' },
    { title: '结果', dataIndex: 'outcome', key: 'outcome' },
    { title: '下一步行动', dataIndex: 'nextAction', key: 'nextAction' },
    { title: '下次跟进日期', dataIndex: 'nextFollowUpDate', key: 'nextFollowUpDate', render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD') : '-' },
  ];

  const stageChartOption = analytics ? {
    title: {
      text: '商机阶段分布',
      left: 'center',
    },
    tooltip: {
      trigger: 'item',
    },
    series: [
      {
        name: '商机',
        type: 'pie',
        radius: '50%',
        data: [
          { value: analytics.stageStats.NEW, name: '新商机' },
          { value: analytics.stageStats.QUALIFIED, name: '已确认' },
          { value: analytics.stageStats.PROPOSAL, name: '方案中' },
          { value: analytics.stageStats.NEGOTIATION, name: '谈判中' },
          { value: analytics.stageStats.WON, name: '已成交' },
          { value: analytics.stageStats.LOST, name: '已流失' },
        ],
      },
    ],
  } : {};

  const priorityChartOption = analytics ? {
    title: {
      text: '商机优先级分布',
      left: 'center',
    },
    tooltip: {
      trigger: 'item',
    },
    series: [
      {
        name: '优先级',
        type: 'pie',
        radius: '50%',
        data: [
          { value: analytics.priorityStats.LOW, name: '低' },
          { value: analytics.priorityStats.MEDIUM, name: '中' },
          { value: analytics.priorityStats.HIGH, name: '高' },
          { value: analytics.priorityStats.URGENT, name: '紧急' },
        ],
      },
    ],
  } : {};

  return (
    <div>
      <Tabs
        defaultActiveKey="leads"
        items={[
          {
            key: 'leads',
            label: '商机列表',
            children: (
              <div>
                <div style={{ marginBottom: 16 }}>
                  <Button type="primary" icon={<PlusOutlined />} onClick={() => { setEditingLead(null); form.resetFields(); setModalVisible(true); }}>
                    创建商机
                  </Button>
                </div>
                <Table
                  columns={leadColumns}
                  dataSource={leads}
                  rowKey="_id"
                  loading={loading}
                />
              </div>
            ),
          },
          {
            key: 'analytics',
            label: '分析报表',
            children: (
              <Row gutter={16}>
                <Col span={12}>
                  <Card title="商机阶段分布">
                    <ReactECharts option={stageChartOption} style={{ height: 300 }} />
                  </Card>
                </Col>
                <Col span={12}>
                  <Card title="商机优先级分布">
                    <ReactECharts option={priorityChartOption} style={{ height: 300 }} />
                  </Card>
                </Col>
                {analytics && (
                  <>
                    <Col span={6}>
                      <Card>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#1890ff' }}>{analytics.totalValue.toLocaleString()}</div>
                          <div style={{ color: '#666' }}>总商机价值</div>
                        </div>
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#52c41a' }}>{analytics.wonValue.toLocaleString()}</div>
                          <div style={{ color: '#666' }}>已成交价值</div>
                        </div>
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#faad14' }}>{analytics.conversionRate}%</div>
                          <div style={{ color: '#666' }}>转化率</div>
                        </div>
                      </Card>
                    </Col>
                    <Col span={6}>
                      <Card>
                        <div style={{ textAlign: 'center' }}>
                          <div style={{ fontSize: '24px', fontWeight: 'bold', color: '#722ed1' }}>{analytics.stageStats.WON}</div>
                          <div style={{ color: '#666' }}>已成交数量</div>
                        </div>
                      </Card>
                    </Col>
                  </>
                )}
              </Row>
            ),
          },
        ]}
      />

      <Modal
        title={editingLead ? '编辑商机' : '创建商机'}
        open={modalVisible}
        onCancel={() => { setModalVisible(false); setEditingLead(null); form.resetFields(); }}
        onOk={() => form.submit()}
        width={800}
      >
        <Form form={form} layout="vertical" onFinish={editingLead ? handleUpdateLead : handleCreateLead}>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="customerName" label="客户名称" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="companyName" label="公司名称" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="contactPerson" label="联系人" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="phone" label="电话" rules={[{ required: true }]}>
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="email" label="邮箱" rules={[{ required: true, type: 'email' }]}>
            <Input />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="position" label="职位">
                <Input />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="industry" label="行业">
                <Input />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="estimatedValue" label="预估价值" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="probability" label="成交概率(%)" rules={[{ required: true }]}>
                <InputNumber min={0} max={100} style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="stage" label="阶段" rules={[{ required: true }]}>
                <Select>
                  <Option value="NEW">新商机</Option>
                  <Option value="QUALIFIED">已确认</Option>
                  <Option value="PROPOSAL">方案中</Option>
                  <Option value="NEGOTIATION">谈判中</Option>
                  <Option value="WON">已成交</Option>
                  <Option value="LOST">已流失</Option>
                </Select>
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="priority" label="优先级" rules={[{ required: true }]}>
                <Select>
                  <Option value="LOW">低</Option>
                  <Option value="MEDIUM">中</Option>
                  <Option value="HIGH">高</Option>
                  <Option value="URGENT">紧急</Option>
                </Select>
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="source" label="来源" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="notes" label="备注">
            <TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="商机详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={[
          <Button key="close" onClick={() => setDetailModalVisible(false)}>
            关闭
          </Button>,
          <Button key="followUp" type="primary" icon={<CommentOutlined />} onClick={() => setFollowUpModalVisible(true)}>
            添加跟进记录
          </Button>,
        ]}
        width={1000}
      >
        {selectedLead && (
          <div>
            <Card size="small" title="基本信息" style={{ marginBottom: 16 }}>
              <Row gutter={16}>
                <Col span={8}>
                  <p><strong>客户名称：</strong>{selectedLead.customerName}</p>
                  <p><strong>公司名称：</strong>{selectedLead.companyName}</p>
                </Col>
                <Col span={8}>
                  <p><strong>联系人：</strong>{selectedLead.contactPerson}</p>
                  <p><strong>电话：</strong>{selectedLead.phone}</p>
                </Col>
                <Col span={8}>
                  <p><strong>邮箱：</strong>{selectedLead.email}</p>
                  <p><strong>职位：</strong>{selectedLead.position || '-'}</p>
                </Col>
              </Row>
              <Row gutter={16}>
                <Col span={8}>
                  <p><strong>预估价值：</strong>¥{selectedLead.estimatedValue.toLocaleString()}</p>
                  <p><strong>成交概率：</strong>{selectedLead.probability}%</p>
                </Col>
                <Col span={8}>
                  <p><strong>阶段：</strong>{getStageTag(selectedLead.stage)}</p>
                  <p><strong>优先级：</strong>{getPriorityTag(selectedLead.priority)}</p>
                </Col>
                <Col span={8}>
                  <p><strong>来源：</strong>{selectedLead.source}</p>
                  <p><strong>行业：</strong>{selectedLead.industry || '-'}</p>
                </Col>
              </Row>
              {selectedLead.notes && (
                <p><strong>备注：</strong>{selectedLead.notes}</p>
              )}
            </Card>

            <Card size="small" title="跟进记录">
              <Table
                columns={followUpColumns}
                dataSource={followUps}
                rowKey="_id"
                pagination={false}
                size="small"
              />
            </Card>
          </div>
        )}
      </Modal>

      <Modal
        title="添加跟进记录"
        open={followUpModalVisible}
        onCancel={() => setFollowUpModalVisible(false)}
        onOk={() => followUpForm.submit()}
        width={600}
      >
        <Form form={followUpForm} layout="vertical" onFinish={handleCreateFollowUp}>
          <Form.Item name="followUpDate" label="跟进日期" rules={[{ required: true }]}>
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="followUpType" label="跟进类型" rules={[{ required: true }]}>
            <Select>
              <Option value="CALL">电话</Option>
              <Option value="EMAIL">邮件</Option>
              <Option value="MEETING">会议</Option>
              <Option value="VISIT">拜访</Option>
              <Option value="OTHER">其他</Option>
            </Select>
          </Form.Item>
          <Form.Item name="notes" label="备注" rules={[{ required: true }]}>
            <TextArea rows={4} />
          </Form.Item>
          <Form.Item name="outcome" label="结果">
            <Input />
          </Form.Item>
          <Form.Item name="nextAction" label="下一步行动">
            <Input />
          </Form.Item>
          <Form.Item name="nextFollowUpDate" label="下次跟进日期">
            <DatePicker showTime style={{ width: '100%' }} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default LeadManagement;