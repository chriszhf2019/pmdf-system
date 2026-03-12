import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'PMDF Management System API',
      version: '1.0.0',
      description: '厂商对渠道市场活动的全生命周期管理系统 API 文档',
      contact: {
        name: 'PMDF Team',
        email: 'support@pmdf.com',
      },
    },
    servers: [
      {
        url: 'http://localhost:5002/api',
        description: '开发服务器',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        User: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            username: { type: 'string' },
            email: { type: 'string', format: 'email' },
            name: { type: 'string' },
            role: { type: 'string', enum: ['MARKETING_MANAGER', 'CHANNEL_MANAGER', 'CHANNEL_PARTNER'] },
            department: { type: 'string' },
            region: { type: 'string' },
          },
        },
        Activity: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            name: { type: 'string' },
            type: { type: 'string' },
            description: { type: 'string' },
            year: { type: 'integer', minimum: 2020, maximum: 2030 },
            quarter: { type: 'integer', minimum: 1, maximum: 4 },
            region: { type: 'string' },
            product: { type: 'string' },
            budget: { type: 'number', minimum: 0 },
            status: { type: 'string', enum: ['PLANNING', 'PENDING_APPROVAL', 'APPROVED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] },
          },
        },
        Lead: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            customerName: { type: 'string' },
            companyName: { type: 'string' },
            contactPerson: { type: 'string' },
            phone: { type: 'string' },
            email: { type: 'string', format: 'email' },
            estimatedValue: { type: 'number', minimum: 0 },
            probability: { type: 'integer', minimum: 0, maximum: 100 },
            stage: { type: 'string', enum: ['NEW', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'] },
            priority: { type: 'string', enum: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] },
          },
        },
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error message' },
            errors: { type: 'array', items: { type: 'object' } },
          },
        },
        Success: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: true },
            message: { type: 'string', example: 'Operation successful' },
          },
        },
      },
    },
    security: [
      {
        bearerAuth: [],
      },
    ],
  },
  apis: ['./src/routes/*.ts', './src/controllers/*.ts'],
};

export const specs = swaggerJsdoc(options);