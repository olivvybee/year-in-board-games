import { InputHTMLAttributes, useId } from 'react';
import classNames from 'classnames';
import { IoCheckmark, IoClose } from 'react-icons/io5';

import styles from './ToggleSwitch.module.css';
import { ScreenReaderOnly } from '../ScreenReaderOnly/ScreenReaderOnly';

interface ToggleSwitchProps extends Omit<
  InputHTMLAttributes<HTMLInputElement>,
  'onChange' | 'value'
> {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}

export const ToggleSwitch = ({
  label,
  value,
  onChange,
  className,
  ...rest
}: ToggleSwitchProps) => {
  const id = useId();

  return (
    <label htmlFor={id} className={classNames(styles.wrapper, className)}>
      <ScreenReaderOnly>
        <input
          id={id}
          type="checkbox"
          checked={value}
          onChange={(e) => onChange?.(e.target.checked)}
          {...rest}
        />
      </ScreenReaderOnly>

      <div className={styles.switchContainer}>
        <div className={styles.track} />
        <div className={classNames(styles.thumb, { [styles.checked]: value })}>
          {value ? <IoCheckmark size={16} /> : <IoClose size={16} />}
        </div>
      </div>

      <span className={styles.label}>{label}</span>
    </label>
  );
};
