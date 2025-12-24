// FilesPanel.tsx
import React, { useCallback } from 'react';
import { FileItem } from './slice/disciplineSliceModels';
import { useLocalization } from '../../root/localizations/hooks/useLocalization';
import './FilesPanel.css';

type Props = { files: FileItem[]; isOpen: boolean; onClose: () => void };

const FilesPanel: React.FC<Props> = ({ files, isOpen, onClose }) => {
  const { localization } = useLocalization();

  const handleDownloadFile = useCallback((file: FileItem) => {
    if (!file.url || file.url === '#') return;
    
    if (file.url.startsWith('blob:')) {
      const link = document.createElement('a');
      link.href = file.url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      window.open(file.url, '_blank');
    }
  }, []);
  
  if (!isOpen) return null;
  return (
    <div>
      <div className="panel-header">
        <div className="panel-title">
          <i className="icon">📁</i>
          <span>{localization('CourseFiles')}</span>
        </div>
        <button className="close-btn" onClick={onClose} title={localization('CloseFilesPanel')}><i className="icon">×</i></button>
      </div>

      <div className="files-content">
        <div className="files-list">
          <h3>{localization('AllFiles')}</h3>
          {files.map(file => (
            <div className="file-list-item" key={file.id}>
              <i className="file-icon">📎</i>
              <div className="file-info">
                <span className="file-name">{file.name}</span>
                <span className="file-size">{file.size}</span>
              </div>
              <button
                className="download-small-btn"
                onClick={() => handleDownloadFile(file)}
                title={localization('Download')}
              >⬇️</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default FilesPanel;

