import { View, Text, Input } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { getWallet, createRecharge } from '../../services/api';
import './index.scss';

const PRESET_AMOUNTS = [50, 100, 200, 500];

const GIFT_RULES = [
  { threshold: 500, rate: 0.15, label: '充500送15%' },
  { threshold: 200, rate: 0.10, label: '充200送10%' },
  { threshold: 100, rate: 0.05, label: '充100送5%' },
];

export default function Recharge() {
  const [balance, setBalance] = useState(0);
  const [selectedAmount, setSelectedAmount] = useState<number>(100);
  const [customAmount, setCustomAmount] = useState('');
  const [loading, setLoading] = useState(false);

  useDidShow(() => { loadWallet(); });

  const loadWallet = async () => {
    try {
      const wallet = await getWallet();
      setBalance(Number(wallet.balance) || 0);
    } catch (e) { console.error(e); }
  };

  const getCurrentAmount = () => {
    if (customAmount) return parseFloat(customAmount) || 0;
    return selectedAmount;
  };

  const getGiftRate = (amount: number) => {
    for (const rule of GIFT_RULES) {
      if (amount >= rule.threshold) return rule.rate;
    }
    return 0;
  };

  const handleRecharge = async () => {
    const amount = getCurrentAmount();
    if (amount <= 0) {
      Taro.showToast({ title: '请选择或输入充值金额', icon: 'none' });
      return;
    }

    setLoading(true);
    try {
      // 前端传分值
      const amountInCents = Math.round(amount * 100);
      const res = await createRecharge(amountInCents);
      const giftRate = getGiftRate(amount);
      const giftAmount = (amount * giftRate).toFixed(2);

      Taro.showModal({
        title: '充值成功',
        content: giftRate > 0
          ? `充值 ${amount} 元，赠送 ${giftAmount} 元，实际到账 ${(amount + amount * giftRate).toFixed(2)} 元`
          : `充值 ${amount} 元已到账`,
        showCancel: false,
        success: () => {
          Taro.switchTab({ url: '/pages/mine/index' });
        },
      });
    } catch (e: any) {
      Taro.showToast({ title: e.message || '充值失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  };

  const handleSelectAmount = (amount: number) => {
    setSelectedAmount(amount);
    setCustomAmount('');
  };

  const handleCustomInput = (e: any) => {
    const val = e.detail.value;
    setCustomAmount(val);
    if (val) setSelectedAmount(0);
  };

  const currentAmount = getCurrentAmount();
  const giftRate = getGiftRate(currentAmount);
  const giftAmount = currentAmount * giftRate;

  return (
    <View className='recharge-page'>
      {/* 当前余额 */}
      <View className='balance-card'>
        <Text className='balance-label'>当前余额(元)</Text>
        <Text className='balance-value'>{balance.toFixed(2)}</Text>
      </View>

      {/* 预设金额 */}
      <View className='section'>
        <Text className='section-title'>充值金额</Text>
        <View className='amount-grid'>
          {PRESET_AMOUNTS.map(amount => (
            <View
              key={amount}
              className={`amount-item ${selectedAmount === amount && !customAmount ? 'active' : ''}`}
              onClick={() => handleSelectAmount(amount)}
            >
              <Text className='amount-value'>{amount}</Text>
              <Text className='amount-unit'>元</Text>
            </View>
          ))}
        </View>
      </View>

      {/* 自定义金额 */}
      <View className='section'>
        <Text className='section-title'>自定义金额</Text>
        <View className='custom-input'>
          <Text className='input-prefix'>¥</Text>
          <Input
            type='digit'
            placeholder='输入其他金额'
            value={customAmount}
            onInput={handleCustomInput}
          />
        </View>
      </View>

      {/* 赠送规则 */}
      <View className='section gift-rules'>
        <Text className='section-title'>充值赠送</Text>
        {GIFT_RULES.map(rule => (
          <View key={rule.threshold} className='rule-item'>
            <Text className='rule-label'>{rule.label}</Text>
            {currentAmount >= rule.threshold && <Text className='rule-check'>✓</Text>}
          </View>
        ))}
      </View>

      {/* 当前赠送预览 */}
      {currentAmount > 0 && (
        <View className='gift-preview'>
          <Text className='preview-text'>
            充值 {currentAmount} 元
            {giftRate > 0 && `，赠送 ${giftAmount.toFixed(2)} 元，到账 ${(currentAmount + giftAmount).toFixed(2)} 元`}
          </Text>
        </View>
      )}

      {/* 充值按钮 */}
      <View className='btn-wrap'>
        <View
          className={`recharge-btn ${loading || currentAmount <= 0 ? 'disabled' : ''}`}
          onClick={handleRecharge}
        >
          <Text className='btn-text'>{loading ? '充值中...' : '立即充值'}</Text>
        </View>
      </View>
    </View>
  );
}
