import React, { useEffect, useState } from 'react';
import {
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  DatePicker,
  Select,
  Space,
  Tag,
  message,
  Card,
  Row,
  Col,
  Upload,
} from 'antd';
import { PlusOutlined, EditOutlined, UploadOutlined, FileOutlined } from '@ant-design/icons';
import { activityAPI, executionAPI } from '../services/api';
import { MarketActivity, ActivityExecution, ActivityDocument } from '../types';
import dayjs from 'dayjs';

const { TextArea } = Input;
const { Option } = Select;

const ActivityExecutionPage: React.FC = () => {
  const [activities, setActivities] = useState<MarketActivity[]>([]);
  const [selectedActivity, setSelectedActivity] = useState<MarketActivity | null>(null);
  const [execution, setExecution] = useState<ActivityExecution | null>(null);
  const [documents, setDocuments] = useState<ActivityDocument[]>([]);
  const [loading, setLoading] = useState(false);
  const [executionModalVisible, setExecutionModalVisible] = useState(false);
  const [documentModalVisible, setDocumentModalVisible] = useState(false);
  const [form] = Form.useForm();
  const [docForm] = Form.useForm();

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    try {
      setLoading(true);
      const response = await activityAPI.getActivities({ status: 'IN_PROGRESS' });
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
      const [execRes, docRes] = await Promise.all([
        executionAPI.getExecutionByActivityId(activity._id),
        executionAPI.getDocumentsByActivityId(activity._id),
      ]);
      setExecution(execRes.execution || null);
      setDocuments(docRes.documents || []);
    } catch (error) {
      console.error('Failed to fetch activity details:', error);
    }
  };

  const handleCreateExecution = async (values: any) => {
    try {
      const data = {
        ...values,
        activityId: selectedActivity?._id,
        actualStartDate: values.actualStartDate?.toISOString(),
        actualEndDate: values.actualEndDate?.toISOString(),
      };
      await executionAPI.createExecution(data);
      message.success('执行记录创建成功');
      setExecutionModalVisible(false);
      form.resetFields();
      if (selectedActivity) {
        handleSelectActivity(selectedActivity);
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const handleUpdateExecution = async (values: any) => {
    try {
      const data = {
        ...values,
        actualStartDate: values.actualStartDate?.toISOString(),
        actualEndDate: values.actualEndDate?.toISOString(),
      };
      await executionAPI.updateExecution(selectedActivity!._id, data);
      message.success('执行记录更新成功');
      setExecutionModalVisible(false);
      if (selectedActivity) {
        handleSelectActivity(selectedActivity);
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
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

  const handleDeleteDocument = async (id: string) => {
    try {
      await executionAPI.deleteDocument(id);
      message.success('文档删除成功');
      if (selectedActivity) {
        handleSelectActivity(selectedActivity);
      }
    } catch (error: any) {
      message.error(error.response?.data?.message || '操作失败');
    }
  };

  const activityColumns = [
    { title: '活动名称', dataIndex: 'name', key: 'name' },
    { title: '类型', dataIndex: 'type', key: 'type' },
    { title: '区域', dataIndex: 'region', key: 'region' },
    { title: '地点', dataIndex: 'location', key: 'location' },
    { title: '实际开始日期', dataIndex: 'actualStartDate', key: 'actualStartDate', render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD') : '-' },
    { title: '实际结束日期', dataIndex: 'actualEndDate', key: 'actualEndDate', render: (date: string) => date ? dayjs(date).format('YYYY-MM-DD') : '-' },
    {
      title: '操作',
      key: 'actions',
      render: (_: any, record: MarketActivity) => (
        <Button type="primary" size="small" onClick={() => handleSelectActivity(record)}>
          查看详情
        </Button>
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
          <Button size="small" danger onClick={() => handleDeleteDocument(record._id)}>
            删除
          </Button>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={16}>
        <Col span={selectedActivity ? 12 : 24}>
          <Card title="执行中的活动" style={{ height: '100%' }}>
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
                  <Button icon={<EditOutlined />} onClick={() => { setExecutionModalVisible(true); form.setFieldsValue(execution); }}>
                    {execution ? '更新执行记录' : '创建执行记录'}
                  </Button>
                  <Button icon={<UploadOutlined />} onClick={() => setDocumentModalVisible(true)}>
                    上传文档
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
              </div>

              {execution && (
                <Card size="small" title="执行记录" style={{ marginBottom: 16 }}>
                  <p><strong>执行详情：</strong>{execution.executionDetails}</p>
                  <p><strong>实际开始日期：</strong>{dayjs(execution.actualStartDate).format('YYYY-MM-DD')}</p>
                  <p><strong>实际结束日期：</strong>{dayjs(execution.actualEndDate).format('YYYY-MM-DD')}</p>
                  <p><strong>实际预算：</strong>¥{execution.actualBudget.toLocaleString()}</p>
                  <p><strong>参与人数：</strong>{execution.attendeeCount}</p>
                  <p><strong>关键亮点：</strong>{execution.keyHighlights.join(', ')}</p>
                  <p><strong>挑战：</strong>{execution.challenges.join(', ')}</p>
                </Card>
              )}

              <Card size="small" title="相关文档">
                <Table
                  columns={documentColumns}
                  dataSource={documents}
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
        title={execution ? '更新执行记录' : '创建执行记录'}
        open={executionModalVisible}
        onCancel={() => setExecutionModalVisible(false)}
        onOk={() => form.submit()}
        width={800}
      >
        <Form form={form} layout="vertical" onFinish={execution ? handleUpdateExecution : handleCreateExecution}>
          <Form.Item name="executionDetails" label="执行详情" rules={[{ required: true }]}>
            <TextArea rows={4} />
          </Form.Item>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="actualStartDate" label="实际开始日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="actualEndDate" label="实际结束日期" rules={[{ required: true }]}>
                <DatePicker style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Row gutter={16}>
            <Col span={12}>
              <Form.Item name="actualBudget" label="实际预算" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
            <Col span={12}>
              <Form.Item name="attendeeCount" label="参与人数" rules={[{ required: true }]}>
                <InputNumber style={{ width: '100%' }} />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item name="keyHighlights" label="关键亮点">
            <TextArea rows={3} placeholder="用逗号分隔多个亮点" />
          </Form.Item>
          <Form.Item name="challenges" label="挑战">
            <TextArea rows={3} placeholder="用逗号分隔多个挑战" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="上传文档"
        open={documentModalVisible}
        onCancel={() => setDocumentModalVisible(false)}
        onOk={() => docForm.submit()}
        width={600}
      >
        <Form form={docForm} layout="vertical" onFinish={handleUploadDocument}>
          <Form.Item name="documentType" label="文档类型" rules={[{ required: true }]}>
            <Select>
              <Option value="PLAN">规划文档</Option>
              <Option value="PROPOSAL">提案文档</Option>
              <Option value="EXECUTION">执行文档</Option>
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
    </div>
  );
};

export default ActivityExecutionPage;