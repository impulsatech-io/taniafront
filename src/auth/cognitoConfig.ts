export const cognitoConfig = {
  region: import.meta.env.VITE_COGNITO_REGION || 'sa-east-1',
  userPoolId: import.meta.env.VITE_USER_POOL_ID || 'sa-east-1_EjmYWP09e',
  clientId: import.meta.env.VITE_USER_POOL_CLIENT_ID || 'omr37hl0djjn43fnvru6i2foe',
};