/**
 * 获取注入到 WebView 的核心 JavaScript 代码
 * 
 * 功能：
 * 1. 检测并提取页面中的 iframe 链接
 * 2. 隐藏不需要的 UI 元素（广告、评论等）
 * 3. 记录访问日期到 localStorage
 * 4. 定期轮询检查页面变化
 * 
 * @returns {string} 注入的 JavaScript 代码字符串
 */
export const getCore = (): string => {
  return `
    (function() {
      'use strict';
      
      // ==================== 常量定义 ====================
      // 定时器标识符，用于清理和重启
      const TIMER_KEY = '__DGZ_SCRIPT_CORE__';
      // 样式标记类名，用于判断是否已注入样式
      const STYLE_MARKER_CLASS = '______xxxxx______';
      // 轮询间隔（毫秒），延迟执行避免阻塞页面加载
      const POLL_INTERVAL = 100;
      // 最大轮询次数，防止无限循环（可选，用于调试）
      const MAX_POLL_COUNT = 1000;
      let pollCount = 0;
      
      /**
       * 清理之前的定时器
       */
      if (window[TIMER_KEY]) {
        clearTimeout(window[TIMER_KEY]);
      }
      
      /**
       * 初始化函数
       * 负责检测 iframe、注入样式、记录访问日期
       */
      function init() {
        try {
          // 防止无限轮询（调试用）
          pollCount++;
          if (pollCount > MAX_POLL_COUNT) {
            console.warn('[Core] 达到最大轮询次数，停止轮询');
            return;
          }
          
          // ==================== 步骤1: 检测并提取 iframe ====================
          const styleMarker = document.querySelector('.' + STYLE_MARKER_CLASS);
          const iframeNodes = document.querySelectorAll('iframe');
          
          // 如果页面中存在 iframe，提取第一个 iframe 的 src 并发送消息
          if (iframeNodes.length > 0) {
            const iframeUrls = [];
            
            // 收集所有 iframe 的 URL
            // 修复：forEach 参数顺序应该是 (item, index)，不是 (i, item)
            iframeNodes.forEach(function(iframe) {
              if (iframe.src) {
                iframeUrls.push(iframe.src);
                // 移除 iframe，避免页面显示嵌套内容
                iframe.remove();
              }
            });
            
            // 发送第一个 iframe 的 URL 到 React Native
            if (iframeUrls[0]) {
              try {
                window.ReactNativeWebView.postMessage(
                  JSON.stringify({
                    type: 'iframe',
                    url: iframeUrls[0],
                  })
                );
              } catch (e) {
                console.error('[Core] 发送消息失败:', e);
              }
            }
          }
          
          // ==================== 步骤2: 注入样式（仅执行一次）====================
          if (!styleMarker) {
            try {
              // 扩展 Date 原型，添加格式化方法
              // 注意：仅在需要时扩展，避免污染全局对象
              if (!Date.prototype.format) {
                Date.prototype.format = function(fmt) {
                  var o = {
                    "M+": this.getMonth() + 1,                 // 月份
                    "d+": this.getDate(),                     // 日
                    "h+": this.getHours(),                    // 小时
                    "m+": this.getMinutes(),                  // 分
                    "s+": this.getSeconds(),                  // 秒
                    "q+": Math.floor((this.getMonth() + 3) / 3), // 季度
                    "S": this.getMilliseconds()              // 毫秒
                  };
                  
                  // 处理年份
                  if (/(y+)/.test(fmt)) {
                    fmt = fmt.replace(
                      RegExp.$1,
                      (this.getFullYear() + "").substring(4 - RegExp.$1.length)
                    );
                  }
                  
                  // 处理其他时间单位
                  for (var k in o) {
                    if (new RegExp("(" + k + ")").test(fmt)) {
                      var value = o[k].toString();
                      fmt = fmt.replace(
                        RegExp.$1,
                        RegExp.$1.length === 1 ? value : ("00" + value).substring(value.length)
                      );
                    }
                  }
                  
                  return fmt;
                };
              }
              
              // 记录访问日期到 localStorage
              try {
                localStorage.setItem('age-notice', new Date().format("yyyyMMdd"));
              } catch (e) {
                console.warn('[Core] 保存访问日期失败:', e);
              }
              
              // ==================== 步骤3: 注入 CSS 样式 ====================
              // CSS 选择器：隐藏广告、评论、导航等不需要的元素
              var css = [
                /* 隐藏评论区域 */
                '#pinglun,',
                '.video-comments-list,',
                '.video-comments-box,',
                /* 隐藏用户相关按钮 */
                '#topnav .head_user li:nth-child(2),',
                '.head_user li:nth-child(3),',
                '#topnav > div:nth-child(1) > div > div.head_user > ul > li:nth-child(2) > a,',
                /* 隐藏广告 */
                '.adx_video_metas,',
                '.van-cell.adx-videos-meta,',
                '.go-marketing,',
                /* 隐藏底部导航 */
                '#app div.foot li:nth-child(5),',
                /* 隐藏通知 */
                '.notice,',
                /* 隐藏 nofollow 链接 */
                'a[rel~="nofollow"],',
                /* 隐藏对话框 */
                '.van-dialog__content,',
                /* 隐藏右侧图标按钮 */
                '.head-icon-btn.head-icon-btn-right > a:nth-child(1) {',
                '  display: none !important;',
                '  pointer-events: none !important;',
                '}',
                /* 禁用视频播放器的交互 */
                '.player_video {',
                '  pointer-events: none !important;',
                '}'
              ].join('\\n');
              
              var head = document.head || document.getElementsByTagName('head')[0];
              var style = document.createElement('style');
              
              style.type = 'text/css';
              style.className = STYLE_MARKER_CLASS;
              
              // 兼容 IE8 及以下版本
              if ((style).styleSheet) {
                (style).styleSheet.cssText = css;
              } else {
                style.appendChild(document.createTextNode(css));
              }
              
              head.appendChild(style);
            } catch (e) {
              console.error('[Core] 注入样式失败:', e);
            }
          }
        } catch (err) {
          console.error('[Core] 初始化失败:', err);
        } finally {
          // 定期轮询，检查页面变化（如动态加载的 iframe）
          // 使用延迟执行，避免阻塞页面渲染
          window[TIMER_KEY] = setTimeout(init, POLL_INTERVAL);
        }
      }
      
      // 立即执行一次初始化
      window[TIMER_KEY] = setTimeout(init, POLL_INTERVAL);
    })()
  `;
};

/**
 * 获取 iframe 视频 URL 提取代码（已废弃，保留用于兼容）
 * 
 * 功能：
 * - 从 iframe 页面中提取视频 URL
 * - 定期轮询检查视频 URL 是否可用
 * 
 * @deprecated 使用 getCore() 代替，此函数保留用于向后兼容
 * @returns {string} 注入的 JavaScript 代码字符串
 */
export const getIframeVideoUrlCode = (): string => {
  return `
    (function() {
      'use strict';
      
      // ==================== 常量定义 ====================
      const MAIN_TIMER_KEY = '__DGZ_SCRIPT_CORE__';
      const IFRAME_TIMER_KEY = '__DGZ_IFRAME_VIDEO_EXTRACTOR__';
      const POLL_INTERVAL = 100;
      const MAX_POLL_COUNT = 1000;
      let pollCount = 0;
      
      /**
       * 清理定时器
       */
      if (window[MAIN_TIMER_KEY]) {
        clearTimeout(window[MAIN_TIMER_KEY]);
      }
      if (window[IFRAME_TIMER_KEY]) {
        clearTimeout(window[IFRAME_TIMER_KEY]);
      }
      
      /**
       * 初始化函数 - 提取视频 URL
       */
      function init() {
        try {
          // 防止无限轮询
          pollCount++;
          if (pollCount > MAX_POLL_COUNT) {
            console.warn('[Core] 视频提取达到最大轮询次数，停止轮询');
            return;
          }
          
          // 查找视频 URL（优先级：window.video_url > window.info.url）
          var url = window.video_url || (window.info ? window.info.url : '');
          
          if (url) {
            try {
              window.ReactNativeWebView.postMessage(
                JSON.stringify({
                  type: '__video_url__',
                  url: url,
                })
              );
              
              // 找到视频 URL 后，可以选择停止轮询
              // 如果需要持续监控，可以注释掉下面的代码
              // if (window[IFRAME_TIMER_KEY]) {
              //   clearTimeout(window[IFRAME_TIMER_KEY]);
              // }
            } catch (e) {
              console.error('[Core] 发送视频 URL 失败:', e);
            }
          }
        } catch (err) {
          console.error('[Core] 提取视频 URL 失败:', err);
          // 移除 alert，使用 console.error 代替
          // alert(err);
        } finally {
          // 定期轮询
          window[IFRAME_TIMER_KEY] = setTimeout(init, POLL_INTERVAL);
        }
      }
      
      // 立即执行一次
      window[IFRAME_TIMER_KEY] = setTimeout(init, POLL_INTERVAL);
    })()
  `;
};