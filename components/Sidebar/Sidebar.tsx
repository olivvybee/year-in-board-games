import { useContext } from 'react';
import { IoCopyOutline, IoSaveOutline, IoShareOutline } from 'react-icons/io5';
import saveAs from 'file-saver';

import { useCopyToClipboard } from '@/utils/useCopyToClipboard';
import { useNativeShare } from '@/utils/useNativeShare';
import { createFileFromDataURL } from '@/utils/createFileFromDataUrl';

import { Button } from '../Button';
import { Expander } from '../Expander';

import styles from './Sidebar.module.css';
import { useMediaQuery } from '@/utils/useMediaQuery';
import { generateAltText } from './generateAltText';
import { dataContext } from '@/context/DataContext';
import { CropSelector } from '../CropSelector';
import { Dropdown, Option } from '../Dropdown';
import { ToggleSwitch } from '../ToggleSwitch/ToggleSwitch';
import { MessageBanner } from '../MessageBanner';

const FILENAME = 'year-in-review';

const GAME_COUNT_OPTIONS: Option<string>[] = [
  { label: '5', value: '5' },
  { label: '10', value: '10' },
  { label: '15', value: '15' },
  { label: '20', value: '20' },
];

interface SidebarProps {
  imageData?: string;
}

export const Sidebar = ({ imageData }: SidebarProps) => {
  const {
    stats,
    username,
    year,
    month,
    sortBy,
    gamesToShow,
    setGamesToShow,
    showHours,
    setShowHours,
    showPlayers,
    setShowPlayers,
  } = useContext(dataContext);

  const [copiedText, copyToClipboard] = useCopyToClipboard();

  const { isSharingSupported, share } = useNativeShare('image/png');
  const shareImage = () => {
    if (imageData) {
      const shareData = {
        file: createFileFromDataURL(imageData, FILENAME),
      };
      share({ data: shareData });
    }
  };

  const downloadImage = () => {
    if (imageData) {
      saveAs(imageData, `${FILENAME}.png`);
    }
  };

  const onGamesToShowChange = (value: string) =>
    setGamesToShow(parseInt(value));

  const altText = generateAltText({ stats, username, year, month, sortBy });

  const showHoursWarning =
    showHours &&
    stats.minutesSpent > 0 &&
    stats.playsWithoutDuration > stats.plays * 0.4;

  return (
    <div className={styles.sidebar}>
      <div className={styles.shareSection}>
        {isSharingSupported && (
          <Button
            className={styles.button}
            icon={IoShareOutline}
            onClick={shareImage}
            disabled={!imageData}>
            Share result
          </Button>
        )}
        <Button
          className={styles.button}
          icon={IoSaveOutline}
          onClick={downloadImage}
          disabled={!imageData}>
          Save result
        </Button>
      </div>

      <div className={styles.spacer} />

      <div className={styles.sectionTitle}>
        <div className={styles.altTextTitleWrapper}>
          <span>Suggested alt text</span>
          <Button
            icon={IoCopyOutline}
            onClick={() => copyToClipboard(altText)}
            small={true}>
            {!!copiedText ? 'Copied' : 'Copy'}
          </Button>
        </div>
      </div>

      <Expander
        renderTrigger={(toggle, isExpanded) => (
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              toggle();
            }}>
            {isExpanded ? 'Hide' : 'Show'} suggested alt text
          </a>
        )}>
        <p className={styles.altText}>{altText}</p>
      </Expander>

      <Expander
        className={styles.altTextExplanation}
        renderTrigger={(toggle) => (
          <a
            href="#"
            onClick={(e) => {
              e.preventDefault();
              toggle();
            }}>
            What is alt text?
          </a>
        )}>
        <p>
          Alt text is used to describe images for people who can't otherwise
          view them.
        </p>
        <p>
          For example, someone who is partially sighted might use software
          called a screen reader, where the computer reads out what's on the
          screen. Alt text is used by that software to describe the image, since
          computers aren't able to accurately detect the contents of an image
          without help.
        </p>
        <p>
          If you're sharing images on social media, please consider adding alt
          text so that they're accessible to everyone.
        </p>
      </Expander>

      <div className={styles.spacer} />

      <span className={styles.sectionTitle}>Settings</span>

      <div className={styles.settings}>
        <div className={styles.input}>
          <label className={styles.gameName} htmlFor="game-count">
            Maximum games to show
          </label>

          <Dropdown
            options={GAME_COUNT_OPTIONS}
            value={gamesToShow.toString()}
            onChange={onGamesToShowChange}
          />
        </div>

        <div className={styles.input}>
          <ToggleSwitch
            label="Show hours stat"
            value={showHours}
            onChange={setShowHours}
          />
          {showHoursWarning && (
            <MessageBanner severity="warning" className={styles.banner}>
              A large number of your plays don't have the duration saved. The
              number of hours in your image will be inaccurate.
            </MessageBanner>
          )}
        </div>

        <div className={styles.input}>
          <ToggleSwitch
            label="Show players stat"
            value={showPlayers}
            onChange={setShowPlayers}
          />
        </div>
      </div>

      <p className={styles.cropHelpText}>Crop settings</p>

      <CropSelector />
    </div>
  );
};
