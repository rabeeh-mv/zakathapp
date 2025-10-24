'use client';

import React, { useState, useEffect } from 'react';
import { Plus, X, Trash2, Download } from 'lucide-react';

interface Asset {
  id: string;
  type: 'gold' | 'silver' | 'cash' | 'business';
  amount: number;
}

interface GoldSilverRates {
  gold: number;
  silver: number;
}

interface ZakathResult {
  type: string;
  amount: number;
  zakath: number;
  nisab: number;
  isEligible: boolean;
  unit: string;
}

// Zakath Results Modal Component
function ZakathResultsModal({ 
  results, 
  rates,
  onClose 
}: { 
  results: ZakathResult[],
  rates: GoldSilverRates,
  onClose: () => void 
}) {
  const downloadResults = () => {
    const date = new Date().toLocaleDateString();
    let content = `ZAKATH CALCULATION REPORT\n`;
    content += `Date: ${date}\n`;
    content += `Current Rates - Gold: ₹${rates.gold}/g | Silver: ₹${rates.silver}/g\n`;
    content += `${'='.repeat(50)}\n\n`;
    
    results.forEach((result) => {
      content += `${result.type}\n`;
      content += `Amount: ${result.amount} ${result.unit}\n`;
      content += `Nisab (Minimum): ${result.nisab.toFixed(2)} ${result.unit}\n`;
      if (result.isEligible) {
        content += `Zakath Due (2.5%): ${result.zakath.toFixed(2)} ${result.unit}`;
        // Add rupee value for gold and silver
        if (result.type === 'Gold (in grams)') {
          const rupeeValue = result.zakath * rates.gold;
          content += ` (₹${rupeeValue.toFixed(2)})`;
        } else if (result.type === 'Silver (in grams)') {
          const rupeeValue = result.zakath * rates.silver;
          content += ` (₹${rupeeValue.toFixed(2)})`;
        }
        content += `\n`;
      } else {
        content += `Zakath Due: Not Applicable (Below Nisab)\n`;
      }
      content += `\n`;
    });
    
    content += `${'='.repeat(50)}\n`;
    content += `SUMMARY\n`;
    
    const goldResult = results.find(r => r.type === 'Gold (in grams)');
    const silverResult = results.find(r => r.type === 'Silver (in grams)');
    const cashResult = results.find(r => r.type === 'Cash at Home');
    const businessResult = results.find(r => r.type === 'Business Assets');
    
    if (goldResult && goldResult.isEligible) {
      const goldRupeeValue = goldResult.zakath * rates.gold;
      content += `Total Gold Zakath: ${goldResult.zakath.toFixed(2)} grams (₹${goldRupeeValue.toFixed(2)})\n`;
    }
    if (silverResult && silverResult.isEligible) {
      const silverRupeeValue = silverResult.zakath * rates.silver;
      content += `Total Silver Zakath: ${silverResult.zakath.toFixed(2)} grams (₹${silverRupeeValue.toFixed(2)})\n`;
    }
    
    const totalCashZakath = 
      (cashResult?.isEligible ? cashResult.zakath : 0) + 
      (businessResult?.isEligible ? businessResult.zakath : 0);
    
    if (totalCashZakath > 0) {
      content += `Total Cash Zakath: ₹${totalCashZakath.toFixed(2)}\n`;
    }
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zakath-calculation-${date}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  };

  const getAssetIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      'Gold (in grams)': '💰',
      'Silver (in grams)': '⚪',
      'Cash at Home': '💵',
      'Business Assets': '🏢'
    };
    return icons[type] || '📊';
  };

  const goldResult = results.find(r => r.type === 'Gold (in grams)');
  const silverResult = results.find(r => r.type === 'Silver (in grams)');
  const cashResult = results.find(r => r.type === 'Cash at Home');
  const businessResult = results.find(r => r.type === 'Business Assets');

  const totalCashZakath = 
    (cashResult?.isEligible ? cashResult.zakath : 0) + 
    (businessResult?.isEligible ? businessResult.zakath : 0);

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-emerald-800">Zakath Calculation</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6 text-gray-500" />
          </button>
        </div>

        <div className="space-y-4 mb-6">
          {results.map((result, index) => (
            <div key={index} className={`rounded-xl p-5 border ${
              result.isEligible 
                ? 'bg-gradient-to-r from-emerald-50 to-teal-50 border-emerald-200' 
                : 'bg-gradient-to-r from-gray-50 to-gray-100 border-gray-200'
            }`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-3">
                    <span className="text-2xl">{getAssetIcon(result.type)}</span>
                    <h3 className="text-lg font-semibold text-gray-800">{result.type}</h3>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Your Amount:</span>
                      <span className="font-medium text-gray-800">{result.amount} {result.unit}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Nisab (Minimum):</span>
                      <span className="font-medium text-gray-700">{result.nisab.toFixed(2)} {result.unit}</span>
                    </div>
                    <div className="h-px bg-gray-300 my-2"></div>
                    <div className="flex justify-between">
                      <span className="text-gray-600 font-semibold">Zakath Due (2.5%):</span>
                      {result.isEligible ? (
                        <div className="text-right">
                          <span className="font-bold text-emerald-700 block">{result.zakath.toFixed(2)} {result.unit}</span>
                          {(result.type === 'Gold (in grams)' || result.type === 'Silver (in grams)') && (
                            <span className="text-xs text-gray-600">
                              (₹{(result.zakath * (result.type === 'Gold (in grams)' ? rates.gold : rates.silver)).toFixed(2)})
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="font-medium text-gray-500">Not Applicable</span>
                      )}
                    </div>
                    {!result.isEligible && (
                      <p className="text-xs text-gray-500 italic mt-1">Below minimum threshold (Nisab)</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl p-6 text-white mb-6">
          <h3 className="text-xl font-bold mb-4">Total Zakath Summary</h3>
          <div className="space-y-3">
            {goldResult && goldResult.isEligible && (
              <div className="flex justify-between items-center">
                <span className="text-emerald-100">Gold Zakath:</span>
                <div className="text-right">
                  <span className="text-2xl font-bold block">{goldResult.zakath.toFixed(2)} grams</span>
                  <span className="text-sm text-emerald-200">₹{(goldResult.zakath * rates.gold).toFixed(2)}</span>
                </div>
              </div>
            )}
            {silverResult && silverResult.isEligible && (
              <div className="flex justify-between items-center">
                <span className="text-emerald-100">Silver Zakath:</span>
                <div className="text-right">
                  <span className="text-2xl font-bold block">{silverResult.zakath.toFixed(2)} grams</span>
                  <span className="text-sm text-emerald-200">₹{(silverResult.zakath * rates.silver).toFixed(2)}</span>
                </div>
              </div>
            )}
            {totalCashZakath > 0 && (
              <div className="flex justify-between items-center">
                <span className="text-emerald-100">Cash Zakath:</span>
                <span className="text-2xl font-bold">₹{totalCashZakath.toFixed(2)}</span>
              </div>
            )}
            {!goldResult?.isEligible && !silverResult?.isEligible && totalCashZakath === 0 && (
              <div className="text-center py-2">
                <p className="text-emerald-100">No Zakath due - All assets below Nisab threshold</p>
              </div>
            )}
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={downloadResults}
            className="flex-1 flex items-center justify-center gap-2 px-6 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors shadow-lg"
          >
            <Download className="w-5 h-5" />
            Download Report
          </button>
          <button
            onClick={onClose}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-semibold hover:bg-gray-300 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

// Main Calculator Component
export default function ZakathCalculator() {
  const [showModal, setShowModal] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [rates, setRates] = useState<GoldSilverRates>({ gold: 6500, silver: 85 });
  const [showKnowMore, setShowKnowMore] = useState(false);
  const [zakathResults, setZakathResults] = useState<ZakathResult[]>([]);

  // Fetch live rates from Google Sheets
  const fetchLiveRates = async () => {
    try {
      const response = await fetch('/api/rates');
      const data = await response.json();
      
      if (data.gold && data.silver) {
        setRates({ gold: data.gold, silver: data.silver });
      }
    } catch (error) {
      console.error('Error fetching live rates:', error);
    }
  };

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedAssets = localStorage.getItem('zakath_assets');
    
    if (savedAssets) {
      try {
        setAssets(JSON.parse(savedAssets));
      } catch (error) {
        console.error('Error loading saved assets:', error);
      }
    }

    // Fetch live rates on component mount
    fetchLiveRates();

    // Set up auto-refresh every 30 seconds
    const intervalId = setInterval(() => {
      fetchLiveRates();
    }, 30000); // 30 seconds

    // Cleanup interval on component unmount
    return () => clearInterval(intervalId);
  }, []);

  // Save assets to localStorage whenever they change
  useEffect(() => {
    if (assets.length > 0) {
      localStorage.setItem('zakath_assets', JSON.stringify(assets));
    }
  }, [assets]);

  const addAsset = (type: 'gold' | 'silver' | 'cash' | 'business') => {
    const newAsset: Asset = {
      id: Date.now().toString(),
      type,
      amount: 0
    };
    setAssets([...assets, newAsset]);
    setShowModal(false);
  };

  const updateAssetAmount = (id: string, amount: number) => {
    setAssets(assets.map(asset => 
      asset.id === id ? { ...asset, amount } : asset
    ));
  };

  const removeAsset = (id: string) => {
    setAssets(assets.filter(asset => asset.id !== id));
  };

  const calculateZakath = () => {
    // Calculate nisab using current fetched silver rate
    const silverNisabValue = rates.silver * 595; // Price of 595 grams of silver (current rate)
    
    const results: ZakathResult[] = assets.map(asset => {
      let nisab = 0;
      let isEligible = false;
      let zakath = 0;
      let unit = '';

      if (asset.type === 'gold') {
        nisab = 85; // 85 grams
        unit = 'grams';
        isEligible = asset.amount >= nisab;
        zakath = isEligible ? asset.amount * 0.025 : 0;
      } else if (asset.type === 'silver') {
        nisab = 595; // 595 grams
        unit = 'grams';
        isEligible = asset.amount >= nisab;
        zakath = isEligible ? asset.amount * 0.025 : 0;
      } else if (asset.type === 'cash' || asset.type === 'business') {
        nisab = silverNisabValue; // Using fetched silver rate × 595
        unit = '₹';
        isEligible = asset.amount >= nisab;
        zakath = isEligible ? asset.amount * 0.025 : 0;
      }

      return {
        type: getAssetLabel(asset.type),
        amount: asset.amount,
        zakath: zakath,
        nisab: nisab,
        isEligible: isEligible,
        unit: unit
      };
    });

    setZakathResults(results);
    setShowResults(true);
  };

  const getAssetLabel = (type: string) => {
    const labels: { [key: string]: string } = {
      gold: 'Gold (in grams)',
      silver: 'Silver (in grams)',
      cash: 'Cash at Home',
      business: 'Business Assets'
    };
    return labels[type] || type;
  };

  const getAssetIcon = (type: string) => {
    const icons: { [key: string]: string } = {
      gold: '💰',
      silver: '⚪',
      cash: '💵',
      business: '🏢'
    };
    return icons[type] || '📊';
  };

  const getPlaceholder = (type: string) => {
    if (type === 'gold') return 'Enter grams (Min: 85g)';
    if (type === 'silver') return 'Enter grams (Min: 595g)';
    const nisab = (rates.silver * 595).toFixed(0);
    return `Enter amount (Min: ₹${nisab})`;
  };

  const clearAllData = () => {
    if (confirm('Are you sure you want to clear all saved data?')) {
      setAssets([]);
      localStorage.removeItem('zakath_assets');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 p-4">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8 pt-6">
          <h1 className="text-3xl font-bold text-emerald-800 mb-4">Zakath Calculator</h1>
          <div className="flex justify-center gap-6 text-sm text-gray-600">
            <span className="font-medium">Gold: ₹{rates.gold}/g</span>
            <span className="font-medium">Silver: ₹{rates.silver}/g</span>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-8 min-h-96">
          {assets.length === 0 ? (
            <div className="flex items-center justify-center h-80">
              <button
                onClick={() => setShowModal(true)}
                className="flex flex-col items-center gap-4 p-8 rounded-2xl border-2 border-dashed border-emerald-300 hover:border-emerald-500 hover:bg-emerald-50 transition-all"
              >
                <div className="w-16 h-16 bg-emerald-500 rounded-full flex items-center justify-center">
                  <Plus className="w-8 h-8 text-white" />
                </div>
                <span className="text-xl font-semibold text-emerald-700">Add your assets</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {assets.map((asset) => (
                <div key={asset.id} className="flex items-center gap-3 p-4 bg-gray-50 rounded-lg">
                  <div className="text-2xl">{getAssetIcon(asset.type)}</div>
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      {getAssetLabel(asset.type)}
                    </label>
                    <input
                      type="number"
                      value={asset.amount || ''}
                      onChange={(e) => updateAssetAmount(asset.id, parseFloat(e.target.value) || 0)}
                      placeholder={getPlaceholder(asset.type)}
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-emerald-500 focus:border-transparent"
                    />
                  </div>
                  <button
                    onClick={() => removeAsset(asset.id)}
                    className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-5 h-5" />
                  </button>
                </div>
              ))}
              
              <button
                onClick={() => setShowModal(true)}
                className="w-full py-3 border-2 border-dashed border-emerald-300 rounded-lg text-emerald-600 hover:bg-emerald-50 transition-colors font-medium"
              >
                + Add more assets
              </button>
            </div>
          )}
        </div>

        {assets.length > 0 && (
          <div className="mt-6 text-center">
            <button
              onClick={calculateZakath}
              className="px-8 py-3 bg-emerald-600 text-white rounded-lg font-semibold hover:bg-emerald-700 transition-colors shadow-lg"
            >
              Calculate Zakath
            </button>
          </div>
        )}

        <div className="mt-4 text-center flex justify-center gap-4">
          <button
            onClick={() => setShowKnowMore(!showKnowMore)}
            className="text-sm text-gray-500 hover:text-emerald-600 transition-colors"
          >
            Know more
          </button>
          {assets.length > 0 && (
            <button
              onClick={clearAllData}
              className="text-sm text-red-500 hover:text-red-700 transition-colors"
            >
              Clear all data
            </button>
          )}
        </div>

        {showKnowMore && (
          <div className="mt-4 p-6 bg-white rounded-lg shadow-md text-sm text-gray-700">
            <h3 className="font-semibold mb-2 text-emerald-800">About Zakath</h3>
            <p className="mb-3">Zakath is one of the Five Pillars of Islam. It is a form of charity that requires Muslims to give 2.5% of their qualifying wealth to those in need each lunar year.</p>
            <div className="space-y-2 text-xs bg-emerald-50 p-4 rounded-lg">
              <p><strong>Gold:</strong> Zakath is due when you have 85 grams or more</p>
              <p><strong>Silver:</strong> Zakath is due when you have 595 grams or more</p>
              <p><strong>Cash & Business:</strong> Zakath is due when value equals or exceeds the price of 595 grams of silver</p>
            </div>
          </div>
        )}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-800">Select Asset Type</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-6 h-6 text-gray-500" />
              </button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <button
                onClick={() => addAsset('gold')}
                className="p-6 bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-xl hover:shadow-lg transition-all border-2 border-yellow-200 hover:border-yellow-400"
              >
                <div className="text-4xl mb-2">💰</div>
                <div className="font-semibold text-gray-800">Gold</div>
              </button>
              
              <button
                onClick={() => addAsset('silver')}
                className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl hover:shadow-lg transition-all border-2 border-gray-200 hover:border-gray-400"
              >
                <div className="text-4xl mb-2">⚪</div>
                <div className="font-semibold text-gray-800">Silver</div>
              </button>
              
              <button
                onClick={() => addAsset('cash')}
                className="p-6 bg-gradient-to-br from-green-50 to-green-100 rounded-xl hover:shadow-lg transition-all border-2 border-green-200 hover:border-green-400"
              >
                <div className="text-4xl mb-2">💵</div>
                <div className="font-semibold text-gray-800">Cash at Home</div>
              </button>
              
              <button
                onClick={() => addAsset('business')}
                className="p-6 bg-gradient-to-br from-blue-50 to-blue-100 rounded-xl hover:shadow-lg transition-all border-2 border-blue-200 hover:border-blue-400"
              >
                <div className="text-4xl mb-2">🏢</div>
                <div className="font-semibold text-gray-800">Business</div>
              </button>
            </div>
          </div>
        </div>
      )}

      {showResults && (
        <ZakathResultsModal
          results={zakathResults}
          rates={rates}
          onClose={() => setShowResults(false)}
        />
      )}
    </div>
  );
}