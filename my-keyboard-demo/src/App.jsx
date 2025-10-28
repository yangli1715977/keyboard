import { useState } from 'react';
// 确保你已经运行了: npm install @ijprest/kle-serial
import { parse } from '@ijprest/kle-serial';
import './App.css';

// 1. 定义一个按键的基础大小（单位：像素）
const KEY_UNIT_SIZE = 60;

// 2. 这是我们键盘的初始数据，是一个按键对象的数组
const initialKeysData = [
  { id: 'key-1', x: 0, y: 0, w: 1, label: 'Esc' },
  { id: 'key-2', x: 1, y: 0, w: 1, label: '1' },
  { id: 'key-3', x: 2, y: 0, w: 1, label: '2' },
  { id: 'key-4', x: 0, y: 1, w: 1.5, label: 'Tab' },
  { id: 'key-5', x: 1.5, y: 1, w: 1, label: 'Q' },
  { id: 'key-6', x: 2.5, y: 1, w: 1, label: 'W' },
];

function App() {
  // 3. 使用 React 的 useState 来“记住”我们的按键数据
  const [keys, setKeys] = useState(initialKeysData);
  // 新增 state：用于存储当前选中的按键 ID
  const [selectedKeyId, setSelectedKeyId] = useState(null);
  // 新增 state: 用于存储 KLE "Raw Data" 文本
  const [rawData, setRawData] = useState('');

  // 这是当表单输入框变化时，我们用来更新 key 数组的函数
  const handleKeyUpdate = (field, value) => {
    setKeys(currentKeys =>
      currentKeys.map(k => {
        if (k.id === selectedKeyId) {
          // 找到了！返回一个 *新的* 对象，更新指定的字段
          // 如果 value 是数字，确保存为数字
          const numValue = (field === 'w' || field === 'x' || field === 'y') ? parseFloat(value) : value;
          return { ...k, [field]: numValue };
        }
        // 不是这个 key，原样返回
        return k;
      })
    );
  };

  // "加载" 按钮的点击事件
  const handleLoadRawData = () => {
    try {
      // 1. 使用 kle-serial 解析文本
      const cleanedData = rawData.replace(/\u00A0/g, ' ');
      const keyboard = parse(cleanedData);
      
      // 2. 将 kle-serial 的格式 转换为 我们的扁平化数据格式
      const newKeys = keyboard.keys.map((k, index) => ({
        id: `kle-key-${index}-${Math.random()}`, // 自动生成新 ID
        x: k.x,
        y: k.y,
        w: k.width,
        h: k.height,
        label: k.labels[0] || '', // 只取第一个刻字
        // 你还可以转换 k.color, k.rotation_angle 等
      }));

      // 3. 更新我们的 keys state
      setKeys(newKeys);
      setSelectedKeyId(null); // 取消选中
    } catch (error) {
      console.error('KLE 解析失败:', error);
      alert('解析失败，请检查你的 KLE "Raw Data" 格式！');
    }
  };

  // 根据 selectedKeyId 找到完整的 key 对象
  const selectedKey = keys.find(k => k.id === selectedKeyId);

  return (
    <div className="editor-container">
      
      {/* 渲染键盘的地方 */}
      <div className="keyboard-area">
        <h1>我的键盘编辑器</h1>
        <div className="keyboard-container">
          {/* 遍历 keys 数组，为每个 key 对象创建一个 <div> */}
          {keys.map(key => (
            <div
              key={key.id}
              // 动态添加一个 'selected' class
              className={`key ${key.id === selectedKeyId ? 'selected' : ''}`}
              style={{
                // 核心定位逻辑
                left: `${key.x * KEY_UNIT_SIZE}px`,
                top: `${key.y * KEY_UNIT_SIZE}px`,
                width: `${key.w * KEY_UNIT_SIZE}px`,
                height: `${(key.h || 1) * KEY_UNIT_SIZE}px`, // 默认1U高度
              }}
              // 添加点击事件
              onClick={() => setSelectedKeyId(key.id)}
            >
              {key.label}
            </div>
          ))}
        </div>
      </div>

      {/* 渲染属性面板的地方 */}
      <div className="sidebar">
        <div className="properties-panel">
          <h3>属性编辑器</h3>

          {/* 如果有选中的按键，就显示表单，否则显示提示 */}
          {selectedKey ? (
            <div>
              <div className="form-group">
                <label>ID: </label>
                <span style={{ fontSize: '12px', wordBreak: 'break-all' }}>{selectedKey.id}</span>
              </div>

              <div className="form-group">
                <label>刻字 (Label): </label>
                <input
                  type="text"
                  value={selectedKey.label}
                  onChange={(e) => handleKeyUpdate('label', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>宽度 (Width): </label>
                <input
                  type="number"
                  step="0.25" // 步进，0.25U
                  value={selectedKey.w}
                  onChange={(e) => handleKeyUpdate('w', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>X 坐标: </label>
                <input
                  type="number"
                  step="0.25"
                  value={selectedKey.x}
                  onChange={(e) => handleKeyUpdate('x', e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Y 坐标: </label>
                <input
                  type="number"
                  step="0.25"
                  value={selectedKey.y}
                  onChange={(e) => handleKeyUpdate('y', e.target.value)}
                />
              </div>

            </div>
          ) : (
            <p>请先选择一个按键</p>
          )}
        </div>

        {/* KLE加载器 */}
        <div className="kle-loader">
          <h4>加载KLE Raw Data</h4>
          <textarea
            rows="5"
            placeholder='从 keyboard-layout-editor.com 粘贴 "Raw Data" 到这里'
            value={rawData}
            onChange={(e) => setRawData(e.target.value)}
          ></textarea>
          <button onClick={handleLoadRawData}>加载</button>
        </div>
      </div>
      
    </div>
  );
}

export default App;