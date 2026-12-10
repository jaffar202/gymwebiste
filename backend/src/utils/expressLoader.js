import MiniApp from './miniExpress.js';

let expressModule = null;

try {
  const mod = await import('express');
  expressModule = mod.default || mod;
} catch (e) {
  // Graceful fallback to zero-dependency MiniApp
  expressModule = function() {
    return new MiniApp();
  };
  expressModule.Router = MiniApp.Router;
  expressModule.json = MiniApp.json;
  expressModule.urlencoded = MiniApp.urlencoded;
  expressModule.static = MiniApp.static;
}

export const express = expressModule;
export const Router = expressModule.Router;
export default expressModule;

