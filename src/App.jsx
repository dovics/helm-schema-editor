import { useState } from 'react';
import SchemaLoader from './components/SchemaLoader';
import HelmChartManager from './components/HelmChartManager';

function App() {
  const [schema, setSchema] = useState(null);
  const [formData, setFormData] = useState({});

  const handleLoad = data => {
    setSchema(data.schema);
    setFormData(data.formData || {});
  };

  const handleClear = () => {
    setSchema(null);
    setFormData({});
  };

  const handleFormSubmit = data => {
    console.log('Form submitted:', data);
    // 这里可以将提交的数据发送到后端或进行其他处理
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      <div className="container mx-auto px-4 py-12">
        {!schema ? (
          <SchemaLoader onLoad={handleLoad} />
        ) : (
          <HelmChartManager
            schema={schema}
            formData={formData}
            onSubmit={handleFormSubmit}
            onClear={handleClear}
          />
        )}
      </div>
    </div>
  );
}

export default App;
