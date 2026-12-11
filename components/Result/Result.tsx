'use client';
import { useContext, useEffect, useRef, useState } from 'react';

import { generateImage } from '@/generator/generateImage';

import styles from './Result.module.css';
import { Sidebar } from '../Sidebar';
import { dataContext } from '@/context/DataContext';
import { MessageBanner } from '../MessageBanner';

export const Result = () => {
  const data = useContext(dataContext);

  const imageRef = useRef<HTMLImageElement>(null);

  const [imageData, setImageData] = useState<string>();

  const updateImageData = async () => {
    const newImageData = await generateImage({
      ...data,
    });
    setImageData(newImageData);
  };

  useEffect(() => {
    if (imageRef.current) {
      updateImageData();
    }
  }, [data]);

  return (
    <div className={styles.wrapper}>
      <img
        ref={imageRef}
        src={imageData || '/placeholder.jpg'}
        className={styles.outputImage}
      />
      <Sidebar imageData={imageData} />
    </div>
  );
};
