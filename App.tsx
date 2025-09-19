
import React, { useState, useCallback } from 'react';
import { ImageUploader } from './components/ImageUploader';
import { generateCharacterWithProduct } from './services/geminiService';
import type { UploadedImage } from './types';
import { SparklesIcon, ExclamationTriangleIcon } from './components/Icons';

const App: React.FC = () => {
  const [characterImage, setCharacterImage] = useState<UploadedImage | null>(null);
  const [productImage, setProductImage] = useState<UploadedImage | null>(null);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => {
        const base64String = (reader.result as string).split(',')[1];
        resolve(base64String);
      };
      reader.onerror = (error) => reject(error);
    });
  };
  
  const handleGenerate = useCallback(async () => {
    if (!characterImage || !productImage) {
      setError("Please upload both a character and a product image.");
      return;
    }

    setIsLoading(true);
    setError(null);
    setGeneratedImage(null);

    try {
      const characterImageBase64 = await fileToBase64(characterImage.file);
      const productImageBase64 = await fileToBase64(productImage.file);
      
      const result = await generateCharacterWithProduct(
        characterImageBase64,
        characterImage.file.type,
        productImageBase64,
        productImage.file.type
      );
      
      if (result) {
        setGeneratedImage(`data:image/png;base64,${result}`);
      } else {
        setError("The model did not return an image. Please try again with different images.");
      }

    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "An unknown error occurred during image generation.");
    } finally {
      setIsLoading(false);
    }
  }, [characterImage, productImage]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-purple-900/50 to-gray-900 text-gray-200 font-sans p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto max-w-6xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl sm:text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">
            Nano Banana Character Fusion
          </h1>
          <p className="mt-4 text-lg text-gray-400 max-w-2xl mx-auto">
            Combine a character and a product. Let AI create a new scene while preserving the original character image's aspect ratio.
          </p>
        </header>

        <main>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <ImageUploader 
              id="character-uploader"
              title="Character Image" 
              onImageUpload={(file, preview) => setCharacterImage({ file, preview })} 
              imagePreview={characterImage?.preview ?? null} 
            />
            <ImageUploader 
              id="product-uploader"
              title="Product Image" 
              onImageUpload={(file, preview) => setProductImage({ file, preview })}
              imagePreview={productImage?.preview ?? null}
            />
          </div>

          <div className="text-center mb-8">
            <button
              onClick={handleGenerate}
              disabled={!characterImage || !productImage || isLoading}
              className="inline-flex items-center justify-center px-8 py-3 bg-purple-600 text-white font-semibold rounded-lg shadow-lg hover:bg-purple-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Generating...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-6 h-6 mr-2" />
                  Generate Fusion
                </>
              )}
            </button>
          </div>
          
          {error && (
             <div className="mt-8 p-4 bg-red-900/50 border border-red-500 text-red-300 rounded-lg flex items-center justify-center">
                <ExclamationTriangleIcon className="w-6 h-6 mr-3"/>
                <p>{error}</p>
             </div>
           )}

          <div className="w-full">
            <h2 className="text-2xl font-bold text-center mb-4 text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500">Result</h2>
            <div className="aspect-video bg-white/5 backdrop-blur-sm border border-white/10 rounded-xl flex items-center justify-center overflow-hidden min-h-[250px] md:min-h-[400px]">
              {isLoading && (
                <div className="text-center text-gray-400 animate-pulse">
                  <SparklesIcon className="w-12 h-12 mx-auto mb-2"/>
                  <p>AI is creating magic...</p>
                </div>
              )}
              {!isLoading && generatedImage && (
                <img src={generatedImage} alt="Generated fusion" className="max-w-full max-h-full object-contain" />
              )}
              {!isLoading && !generatedImage && (
                 <div className="text-center text-gray-500">
                    <p>Your generated image will appear here.</p>
                 </div>
              )}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
