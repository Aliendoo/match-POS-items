import React from 'react';
import { useDropzone } from 'react-dropzone';
import './FileUpload.css';

const FileUpload = ({ onFileUpload, isLoading, fileName, csvData, error }) => {
  const onDrop = React.useCallback((acceptedFiles) => {
    const file = acceptedFiles[0];
    if (file && file.type === 'text/csv') {
      onFileUpload(file);
    } else {
      onFileUpload(null, 'Please upload a valid CSV file.');
    }
  }, [onFileUpload]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'text/csv': ['.csv']
    },
    multiple: false
  });

  return (
    <div className="upload-section">
      <div 
        {...getRootProps()} 
        className={`upload-area ${isDragActive ? 'active' : ''} ${csvData ? 'has-data' : ''}`}
      >
        <input {...getInputProps()} />
        {isLoading ? (
          <div className="loading">
            <div className="spinner"></div>
            <p>Processing recipe CSV file...</p>
          </div>
        ) : csvData ? (
          <div className="success-message">
            <div className="success-icon">✅</div>
            <h3>Recipe file uploaded successfully!</h3>
            <p>{fileName}</p>
            <p>{csvData.length} recipe entries loaded</p>
          </div>
        ) : (
          <div className="upload-prompt">
            <div className="upload-icon">📁</div>
            <h3>Drop your recipe CSV file here</h3>
            <p>or click to browse</p>
            <p className="file-types">Supports: .csv files with RecipeName, IngName, IngQty, IngUofM columns</p>
          </div>
        )}
      </div>

      {error && (
        <div className="error-message">
          <span>⚠️ {error}</span>
        </div>
      )}
    </div>
  );
};

export default FileUpload; 