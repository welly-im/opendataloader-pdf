import { convert } from '@opendataloader/pdf';
import fs from 'fs';
import path from 'path';

export async function processPdfs(inputPaths, outputDir, formats = ['markdown', 'json']) {
  try {
    // Force Java 21 path to override system default Java 8
    const java21Path = 'C:\\Program Files\\Eclipse Adoptium\\jdk-21.0.11.10-hotspot\\bin';
    if (!process.env.PATH.includes(java21Path)) {
      process.env.PATH = `${java21Path};${process.env.PATH}`;
    }

    const formatString = formats.join(',');
    
    // Using @opendataloader/pdf wrapper
    await convert(inputPaths, {
      outputDir: outputDir,
      format: formatString,
      quiet: true, // Suppress console output for clean API response
    });
    
    console.log("FILES IN OUTPUT DIR:", fs.readdirSync(outputDir));
    
    // Check results
    const generatedFiles = fs.readdirSync(outputDir);
    const debugInfo = { outputDir, generatedFiles };
    
    const results = inputPaths.map((inputPath) => {
      const fileName = path.basename(inputPath);
      const baseName = fileName.replace(/\.pdf$/i, '');
      const outputs = {};
      
      formats.forEach((fmt) => {
        let ext = fmt;
        if (fmt === 'markdown') ext = 'md';
        if (fmt === 'tagged-pdf') ext = 'pdf';
        
        // Find a file that starts with the baseName
        let matchingFile = generatedFiles.find(f => 
          f.toLowerCase().includes(baseName.toLowerCase()) && f.toLowerCase().endsWith(`.${ext}`)
        );
        
        // If not found, and there's only ONE file with this extension in the folder, just use it!
        // This is a robust fallback for single-file batches.
        if (!matchingFile) {
          const filesWithExt = generatedFiles.filter(f => f.toLowerCase().endsWith(`.${ext}`));
          if (filesWithExt.length === 1) {
            matchingFile = filesWithExt[0];
          }
        }
        
        if (matchingFile) {
          outputs[fmt] = path.join(outputDir, matchingFile);
        }
      });
      
      return {
        originalName: fileName,
        outputs,
        success: Object.keys(outputs).length > 0
      };
    });
    
    return { results, debugInfo };
  } catch (error) {
    console.error("Conversion error:", error);
    throw error;
  }
}
