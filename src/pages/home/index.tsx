import { useCallback, useRef } from 'react';
import { View, StyleSheet, Alert } from 'react-native';
import jssdk from '@htyf-mp/js-sdk';
import WebviewCore from '../../components/webview';
import Header from '../../components/Header';
import { getCore } from './core';
import type { WebViewMessageEvent } from 'react-native-webview';

/**
 * 动漫基地主页面组件
 * 
 * 功能：
 * - 显示动漫网站 WebView
 * - 处理 iframe 嵌套视频链接提取
 * - 自动打开视频播放器
 * 
 * 技术实现：
 * - 使用 WebView 加载目标网站
 * - 注入 JavaScript 代码提取视频链接
 * - 使用 Puppeteer 处理嵌套 iframe
 */

// 配置常量
const USER_AGENT = "Mozilla/5.0 (iPhone; CPU iPhone OS 13_2_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/13.0.3 Mobile/15E148 Safari/604.1";
const BASE_URL = 'https://web.age-spa.com:8443';
const LOADING_TOAST_DURATION = 6000; // 6秒
const PUPPETEER_WAIT_TIME = 3000; // 3秒，等待页面加载
const MAX_RECURSION_DEPTH = 5; // 最大递归深度，防止无限循环

/**
 * 视频数据接口
 */
interface VideoData {
  url: string;
  type: 'iframe' | 'video';
}

function App() {
  // 使用 ref 跟踪递归深度，防止无限循环
  const recursionDepthRef = useRef(0);
  const isProcessingRef = useRef(false);

  /**
   * 从 iframe 页面提取视频 URL 的 JavaScript 代码
   * 
   * 策略：
   * 1. 优先查找 window.video_url
   * 2. 其次查找 window.info.url
   * 3. 再次查找页面中的 video 标签
   * 4. 最后查找嵌套的 iframe
   */
  const getVideoExtractionCode = useCallback(() => {
    return `function(callback) {
      try {
        // 策略1: 查找全局变量 video_url
        var url = window.video_url || 
                  // 策略2: 查找 info 对象中的 url
                  (window.info ? window.info.url : '') || 
                  // 策略3: 查找页面中的 video 标签
                  (document.querySelector('video') && document.querySelector('video').src);
        
        if (url) {
          callback(null, {
            type: 'video',
            url: url
          });
          return;
        }
        
        // 策略4: 查找嵌套的 iframe
        var iframe = document.querySelector('iframe');
        if (iframe && iframe.src) {
          callback(null, {
            type: 'iframe',
            url: iframe.src
          });
          return;
        }
        
        // 未找到视频链接
        callback(new Error('未找到视频链接'), null);
      } catch (error) {
        callback(error, null);
      }
    }`;
  }, []);

  /**
   * 处理视频数据
   * 
   * 流程：
   * 1. 如果是 iframe，使用 Puppeteer 提取视频链接（递归）
   * 2. 如果是 video，直接打开视频播放器
   * 
   * @param data - 视频数据对象
   * @param depth - 当前递归深度（内部使用）
   */
  const getVideo = useCallback(async (data: VideoData, depth: number = 0): Promise<void> => {
    // 防止重复处理
    if (isProcessingRef.current) {
      console.warn('[App] 视频处理正在进行中，跳过重复请求');
      return;
    }

    // 防止无限递归
    if (depth >= MAX_RECURSION_DEPTH) {
      console.error(`[App] 递归深度超过限制 (${MAX_RECURSION_DEPTH})，停止处理`);
      await jssdk.showToast({
        title: '处理失败',
        description: '嵌套层级过深，无法提取视频链接',
        type: 'error',
      });
      return;
    }

    // 处理 iframe 类型
    if (data?.type === 'iframe' && data?.url) {
      isProcessingRef.current = true;
      recursionDepthRef.current = depth + 1;

      // 显示加载提示
      jssdk.showToast({
        title: '资源加载中...',
        type: 'loading',
        duration: LOADING_TOAST_DURATION,
      });

      try {
        // 使用 Puppeteer 提取嵌套 iframe 中的视频链接
        const res = await jssdk.puppeteer({
          debug: false,
          url: data.url,
          jscode: getVideoExtractionCode(),
          wait: PUPPETEER_WAIT_TIME,
          headers: {
            'referer': `${BASE_URL}/`,
            'sec-fetch-dest': 'iframe',
            'user-agent': USER_AGENT,
          },
        });
        isProcessingRef.current = false;
        // 递归处理提取到的数据
        if (res?.data) {
          await getVideo(res.data, depth + 1);
        } else {
          throw new Error('Puppeteer 返回数据为空');
        }
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error('[App] 提取视频链接失败:', errorMessage, data.url);
        await jssdk.showToast({
          title: '资源加载失败',
          description: errorMessage || data.url,
          type: 'error',
        });
      } finally {
        isProcessingRef.current = false;
      }
      return;
    }

    // 处理 video 类型 - 直接打开视频播放器
    if (data?.type === 'video' && data?.url) {
      try {
        // 显示成功提示
        await jssdk.showToast({
          title: '资源加载成功',
          description: '正在打开视频播放器...',
          type: 'success',
        });

        // 打开视频播放器
        jssdk.openVideoPlayer({
          url: data.url,
          title: '动漫视频',
        });
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error('[App] 打开视频播放器失败:', errorMessage);
        
        await jssdk.showToast({
          title: '打开失败',
          description: errorMessage,
          type: 'error',
        });
      }
      return;
    }

    // 未知类型或数据格式错误
    console.warn('[App] 未知的视频数据类型:', data);
  }, [getVideoExtractionCode]);

  /**
   * 处理 WebView 消息
   * 
   * 接收来自注入的 JavaScript 代码的消息
   * 消息格式: { type: 'iframe' | 'video', url: string }
   */
  const handleWebViewMessage = useCallback(async (e: WebViewMessageEvent) => {
    try {
      const messageData = e.nativeEvent.data;
      
      if (__DEV__) {
        console.log('[App] 收到 WebView 消息:', messageData);
      }

      // 解析 JSON 数据
      const data: VideoData = JSON.parse(messageData);
      
      // 验证数据格式
      if (!data || !data.type || !data.url) {
        console.warn('[App] 消息数据格式不正确:', data);
        return;
      }

      // 处理视频数据
      await getVideo(data);
    } catch (error) {
      // 错误处理：可能是 JSON 解析失败或其他错误
      const errorMessage = error instanceof Error ? error.message : String(error);
      console.error('[App] 处理 WebView 消息失败:', errorMessage);
      
      // 只在开发环境显示详细错误
      if (__DEV__) {
        await jssdk.showToast({
          title: '消息处理失败',
          description: errorMessage,
          type: 'error',
        });
      }
    }
  }, [getVideo]);

  return (
    <View style={styles.container}>
      <Header title="动漫基地" />
      <View style={styles.webviewContainer}>
        <WebviewCore
          url={BASE_URL}
          injectedJavaScript={getCore()}
          onMessage={handleWebViewMessage}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  webviewContainer: {
    flex: 1,
  },
});

export default App;
