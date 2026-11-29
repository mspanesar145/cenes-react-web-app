import {defineConfig,loadEnv} from 'vite';
export default defineConfig(({mode})=>({server:{proxy:{'/api':{target:loadEnv(mode,'.','').API_PROXY_TARGET || 'http://cenes-staging-alb-1845311349.us-west-1.elb.amazonaws.com',changeOrigin:true}}}}));
