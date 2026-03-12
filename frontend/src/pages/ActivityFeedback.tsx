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
  Upload,
} from 'antd';
import { PlusOutlined, EditOutlined, UploadOutlined, FileOutlined, CheckOutlined } from '@ant-design/icons';
import { activityAPI, executionAPI, leadAPI } from '../services/api';
import { MarketActivity, ActivityDocument, Lead } from '../types';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;

const ActivityFeedback: React.FC = () => {
  const [activities, setActivities] = useState<MarketActivity[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<MarketActivity | null>(null);
  const [documents, setDocuments] = useState<ActivityDocument[]>([]);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(false);
  const [documentModalVisible, setDocumentModalVisible] = useState(false);
  const [leadModalVisible, setLeadModalVisible] = useState(false);
  const [docForm] = Form.useForm();
  const [leadForm] = Form.useForm();

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await activityAPI.getActivities({ status: 'COMPLETED' });
      setActivities(response.activities || []);
    } catch (error) {
      console.error('Failed to fetch activities:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectActivity = async (activity: MarketActivity) => {
    setSelectedActivity(activity);
    try {
      const [docRes, leadRes] = await Promise.all([
        executionAPI.getDocumentsByActivityId(activity._id),
        leadAPI.getLeads({ activityId: activity._id }),
      ]);
      setDocuments(docRes.documents || []);
      setLeads(leadRes.leads || []);
    } catch (error) {
      console.error('Failed to fetch activity details:', error);
    }
  };

  const handleUploadDocument = async (values: any) => {
    try {
      const formData = new FormData();
      formData.append('activityId', selectedActivity!._id);
      formData.append('documentType', values.documentType);
      formData.append('description', values.description || '');
      if (values.file) {
        formData.append('file', values.file.file);
      }
      await executionAPI.uploadDocument(formData);
      message.success('文档上传成功');
      setDocumentModalVisible(false);
      docForm.resetFields();
      if (selectedActivity) {
        handleSelectActivity(selectedActivity);
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleCreateLead = async (values: any) => {
    try {
      const data = {
        ...values,
        activityId: selectedActivity?._id,
      };
      await leadAPI.createLead(data);
      message.success('商机创建成功');
      setLeadModalVisible(false);
      leadForm.resetFields();
      if (selectedActivity) {
        handleSelectActivity(selectedActivity);
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleCompleteActivity = async (id: string) => {
    try {
      await activityAPI.completeActivity(id);
      message.success('活动已完成');
      fetchActivities();
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const activityColumns = [
    { title: '活动名称', dataIndex: 'name', key: 'name' },
    { title: '类型', dataIndex: 'type', key: 'type' },
    { title: '区域', dataIndex: 'region', key: 'region' },
    { title: '地点', dataIndex: 'location', key: 'location' },
    { title: '实际结束日期', dataIndex: 'actualEndDate', key: 'actualEndDate', render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD') : '-' },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: MarketActivity) => (
        <Space>
          <Button type="primary" size="small" onClick={() => handleSelectActivity(record)}>
            查看详情
          </Button>
          {record.status !== 'COMPLETED' && (
            <Button icon={<CheckOutlined />} size="small" type="primary" onClick={() => handleCompleteActivity(record._id)}>
              完成活动
            </Button>
          )}
        </Space>
      ),
    },
  ];

  const documentColumns = [
    { title: '文档名称', dataIndex: 'fileName', key: 'fileName' },
    { title: '类型', dataIndex: 'documentType', key: 'documentType', render: (type: string) => <Tag>{type}</Tag> },
    { title: '大小', dataIndex: 'fileSize', key: 'fileSize', render: (size: number) => `${(size / 1024).toFixed(2)} KB` },
    { title: '描述', dataIndex: 'description', key: 'description' },
    { title: '上传时间', dataIndex: 'createdAt', key: 'createdAt', render: (date: string) => dayjs(date).format('YYYY-MM-DD HH:mm') },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: ActivityDocument) => (
        <Space>
          <Button size="small" href={record.fileUrl} target="_blank">
            下载
          </Button>
        </Space>
      ),
    },
  ];

  const leadColumns = [
    { title: '客户名称', dataIndex: 'customerName', key: 'customerName' },
    { title: '公司名称', dataIndex: 'companyName', key: 'companyName' },
    { title: '联系人', dataIndex: 'contactPerson', key: 'contactPerson' },
    { title: '电话', dataIndex: 'phone', key: 'phone' },
    { title: '预估价值', dataIndex: 'estimatedValue', key: 'estimatedValue', render: (value: number) => `¥${value.toLocaleString()}` },
    { title: '阶段', dataIndex: 'stage', key: 'stage', render: (stage: string) => <Tag color={stage === 'WON' ? 'success' : 'default'}>{stage}</Tag> },
    { title: '优先级', dataIndex: 'priority', key: 'priority', render: (priority: string) => <Tag color={priority === 'HIGH' ? 'warning' : 'default'}>{priority}</Tag> },
  ];

  return (
    <div>
      <Row gutter={16}>
        <Col span={selectedActivity ? 12 : 24}>
          <Card title="已完成的活动" style={{ height: '100%' }}>
            <Table
              columns={activityColumns}
              dataSource={activities}
              rowKey="_id"
              loading={loading}
              pagination={false}
            />
          </Card>
        </Col>
        {selectedActivity && (
          <Col span={12}>
            <Card
              title={selectedActivity.name}
              extra={
                <Space>
                  <Button icon={<UploadOutlined />} onClick={() => setDocumentModalVisible(true)}>
                    上传反馈文档
                  </Button>
                  <Button icon={<PlusOutlined />} onClick={() => setLeadModalVisible(true)}>
                    添加商机
                  </Button>
                </Space>
              }
              style={{ height: '100%' }}
            >
              <div style={{ marginBottom: 16 }}>
                <p><strong>活动类型：</strong>{selectedActivity.type}</p>
                <p><strong>区域：</strong>{selectedActivity.region}</p>
                <p><strong>地点：</strong>{selectedActivity.location || '未设置'}</p>
                <p><strong>预算：</strong>¥{selectedActivity.budget.toLocaleString()}</p>
                <p><strong>实际结束日期：</strong>{selectedActivity.actualEndDate ? dayjs(selectedActivity.actualEndDate).format('YYYY-MM-DD') : '未设置'}</p>
              </div>

              <Card size="small" title="反馈文档" style={{ marginBottom: 16 }}>
                <Table
                  columns={documentColumns}
                  dataSource={documents}
                  rowKey="_id"
                  pagination={false}
                  size="small"
                />
              </Card>

              <Card size="small" title="商机信息">
                <Table
                  columns={leadColumns}
                  dataSource={leads}
                  rowKey="_id"
                  pagination={false}
                  size="small"
                />
              </Card>
            </Card>
          </Col>
        )}
      </Row>

      <Modal
        title="上传反馈文档"
        open={documentModalVisible}
        onCancel={() => setDocumentModalVisible(false)}
        onOk={() => docForm.submit()}
        width={600}
      >
        <Form form={docForm} layout="vertical" onFinish={handleUploadDocument}>
          <Form.Item name="documentType" label="文档类型" rules={[{ required: true }]}>
            <Select>
              <Option value="FEEDBACK">反馈文档</Option>
              <Option value="ATTACHMENT">附件</Option>
            </Select>
          </Form.Item>
          <Form.Item name="file" label="文件" rules={[{ required: true }]}>
            <Upload beforeUpload={() => false} maxCount={1}>
              <Button icon={<UploadOutlined />}>选择文件</Button>
            </Upload>
          </Form.Item>
          <Form.Item name="description" label="描述">
            <TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="添加商机"
        open={leadModalVisible}
        onCancel={() => setLeadModalVisible(false)}
        onOk={() => leadForm.submit()}
        width={800}
      >
        <Form form={leadForm} layout="vertical" onFinish={handleCreateLead}>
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
    </div>
  );
};

export default ActivityFeedback;