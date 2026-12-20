import React, { useMemo } from 'react';
import { View, Text, StyleSheet, SafeAreaView, TouchableOpacity } from 'react-native';
import jssdk from '@htyf-mp/js-sdk';
import { useNavigation } from '@react-navigation/native';

/**
 * Header 组件
 * 
 * 功能：
 * - 显示页面标题
 * - 提供返回按钮（当可以返回时）
 * - 适配小程序胶囊按钮位置，确保标题居中
 * 
 * 布局策略：
 * - 使用三栏布局（左侧占位 + 标题 + 右侧占位）
 * - 左右占位宽度 = 胶囊按钮宽度 + 右边距 + 10px 额外间距
 * - 标题区域 flex: 1，确保居中显示
 * 
 * @param props.title - 显示的标题文本
 */
const Header = ({ title }: { title: string }) => {
  const navigation = useNavigation();
  
  /**
   * 获取小程序胶囊按钮的位置信息
   * 用于计算左右占位宽度，确保标题居中
   */
  const menuButtonRect = useMemo(() => {
    return jssdk.getMenuButtonBoundingClientRect();
  }, []);
  
  /**
   * 计算右侧占位宽度
   * 宽度 = 胶囊按钮宽度 + 右边距 + 10px 额外间距
   * 这样标题可以完美居中，不受胶囊按钮影响
   */
  const rightSpacerWidth = useMemo(() => {
    return menuButtonRect.width + menuButtonRect.right + 10;
  }, [menuButtonRect]);
  
  return (
    <SafeAreaView style={styles.safeArea}>
      <View
        style={[
          styles.container,
          // 如果胶囊按钮有高度，使用其高度；否则使用默认高度
          menuButtonRect.height ? { height: menuButtonRect.height } : {},
          styles.rowLayout,
        ]}>
        {/* 返回按钮 - 仅在可以返回时显示 */}
        {navigation.canGoBack() && (
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backBtn}
            // 扩大点击区域，提升用户体验
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityLabel="返回"
            accessibilityRole="button">
            <Text numberOfLines={1} style={styles.backIcon}>
              {'‹'}
            </Text>
          </TouchableOpacity>
        )}
        
        {/* 左侧占位 - 平衡右侧胶囊按钮 */}
        <View style={[styles.spacer, { width: rightSpacerWidth }]} />
        
        {/* 标题区域 - 居中显示 */}
        <View style={styles.titleWrap} pointerEvents="none">
          <Text numberOfLines={1} style={styles.title}>
            {title}
          </Text>
        </View>
        
        {/* 右侧占位 - 适配胶囊按钮位置 */}
        <View style={[styles.spacer, { width: rightSpacerWidth }]} />
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    backgroundColor: '#000',
    flexShrink: 0,
  },
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    // Android 阴影
    elevation: 4,
    // iOS 阴影
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    paddingVertical: 10,
  },
  rowLayout: {
    flexDirection: 'row',
    alignItems: 'center',
    position: 'relative',
  },
  backBtn: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
    minWidth: 44, // 最小触摸区域 44x44
  },
  backIcon: {
    color: '#fff',
    fontSize: 22,
    fontWeight: 'bold',
  },
  spacer: {
    height: 1,
    flexShrink: 0,
  },
  titleWrap: {
    flexShrink: 0,
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    minHeight: 44, // 最小触摸区域
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
});

export default Header;
