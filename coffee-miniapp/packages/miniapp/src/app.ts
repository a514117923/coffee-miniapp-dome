import { PropsWithChildren, Fragment } from 'react';
import { useLaunch } from '@tarojs/taro';
import './styles/app.scss';

function App({ children }: PropsWithChildren) {
  useLaunch(() => {
    console.log('CoffeeNow 小程序启动');
  });

  return <Fragment>{children}</Fragment>;
}

export default App;
