/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calendar, 
  Clock, 
  Building2, 
  User, 
  Phone, 
  CheckCircle2, 
  AlertCircle, 
  Copy, 
  ArrowRight,
  Check,
  X,
  RefreshCw
} from 'lucide-react';
import { AppData, ClientInfo, Proposal, Step } from './types';
import { decodeData, generateShareLink, copyToClipboard } from './lib/utils';

const SURVEY_TYPES = ['신규', '재확인'] as const;

export default function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [step, setStep] = useState<Step>('initial');
  
  // Form states for initial sender
  const [clientInfo, setClientInfo] = useState<ClientInfo>({
    clientName: '',
    contactPerson: '',
    clientPhone: '',
    surveyType: '신규'
  });
  const [proposal, setProposal] = useState<Proposal>({
    date: new Date().toISOString().split('T')[0],
    time: '10:00'
  });
  
  // Alternative proposal state
  const [altProposal, setAltProposal] = useState<Proposal>({
    date: new Date().toISOString().split('T')[0],
    time: '14:00'
  });

  const [shareLink, setShareLink] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [showAltForm, setShowAltForm] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const encodedData = params.get('data');
    if (encodedData) {
      const decoded = decodeData(encodedData);
      if (decoded) {
        setData(decoded);
        setStep(decoded.step);
      }
    }
  }, []);

  const handleCopy = async (text: string) => {
    await copyToClipboard(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleInitialSubmit = () => {
    if (!clientInfo.clientName || !clientInfo.contactPerson || !clientInfo.clientPhone || !proposal.date || !proposal.time) {
      alert('모든 필수 정보를 입력해주세요.');
      return;
    }
    const newData: AppData = {
      step: 'recipient-proposal',
      clientInfo,
      initialProposal: proposal
    };
    setShareLink(generateShareLink(newData));
  };

  const handleRecipientAccept = () => {
    if (!data) return;
    const newData: AppData = {
      ...data,
      step: 'recipient-accepted-initial'
    };
    setShareLink(generateShareLink(newData));
  };

  const handleRecipientAltSubmit = () => {
    if (!data) return;
    const newData: AppData = {
      ...data,
      step: 'recipient-proposed-alternative',
      alternativeProposal: altProposal
    };
    setShareLink(generateShareLink(newData));
  };

  const handleSenderFinalizeInitial = () => {
    if (!data) return;
    const newData: AppData = {
      ...data,
      step: 'final-status',
      finalStatus: 'initial-accepted',
      finalDate: data.initialProposal.date,
      finalTime: data.initialProposal.time
    };
    setShareLink(generateShareLink(newData));
  };

  const handleSenderAcceptAlt = () => {
    if (!data || !data.alternativeProposal) return;
    const newData: AppData = {
      ...data,
      step: 'final-status',
      finalStatus: 'alternative-accepted',
      finalDate: data.alternativeProposal.date,
      finalTime: data.alternativeProposal.time
    };
    setShareLink(generateShareLink(newData));
  };

  const handleSenderRejectAlt = () => {
    if (!data) return;
    const newData: AppData = {
      ...data,
      step: 'final-status',
      finalStatus: 'alternative-rejected',
      finalDate: data.initialProposal.date,
      finalTime: data.initialProposal.time
    };
    setShareLink(generateShareLink(newData));
  };

  const renderHeader = () => (
    <div className="text-center mb-8">
      <h1 className="text-3xl font-bold text-emerald-600 mb-2">벤처기업 확인 실사 일정 조율</h1>
      <p className="text-gray-500 text-sm">KED 한국기업데이터 평가위원 전용 도구</p>
    </div>
  );

  const renderFooter = () => (
    <div className="mt-12 pt-8 border-t border-gray-100 text-center text-gray-500 text-sm">
      <p>기타 궁금한 사항은 아래의 연락처로 문의바랍니다.</p>
      <p className="font-bold text-emerald-600 mt-1">010-2539-4697</p>
      <p className="mt-4">KED_한국기업데이터 평가위원장 금정섭</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-emerald-50 py-8 px-4 font-sans">
      <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl p-6 md:p-10">
        {renderHeader()}

        <AnimatePresence mode="wait">
          {step === 'initial' && (
            <motion.div
              key="initial"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="bg-emerald-50 p-4 rounded-xl text-emerald-800 text-sm leading-relaxed">
                <p className="font-bold mb-2">실사 일정 제안 안내</p>
                <p>벤처기업 확인을 위해 기업 실사 일정을 제안합니다. 많은 업체들이 평가 대기 중에 있으므로 가급적 제안드리는 일정에 맞춰 주실 것을 부탁드립니다.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Building2 size={16} /> 거래처명
                  </label>
                  <input 
                    type="text" 
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    placeholder="(주)테스트기업"
                    value={clientInfo.clientName}
                    onChange={e => setClientInfo({...clientInfo, clientName: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <User size={16} /> 담당자 성함
                  </label>
                  <input 
                    type="text" 
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    placeholder="홍길동"
                    value={clientInfo.contactPerson}
                    onChange={e => setClientInfo({...clientInfo, contactPerson: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Phone size={16} /> 연락처
                  </label>
                  <input 
                    type="text" 
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    placeholder="010-0000-0000"
                    value={clientInfo.clientPhone}
                    onChange={e => setClientInfo({...clientInfo, clientPhone: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <RefreshCw size={16} /> 실사 구분
                  </label>
                  <select 
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all bg-white"
                    value={clientInfo.surveyType}
                    onChange={e => setClientInfo({...clientInfo, surveyType: e.target.value as any})}
                  >
                    {SURVEY_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-gray-100">
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Calendar size={16} /> 제안 날짜
                  </label>
                  <input 
                    type="date" 
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    value={proposal.date}
                    onChange={e => setProposal({...proposal, date: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                    <Clock size={16} /> 제안 시간
                  </label>
                  <input 
                    type="time" 
                    className="w-full p-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
                    value={proposal.time}
                    onChange={e => setProposal({...proposal, time: e.target.value})}
                  />
                </div>
              </div>

              <button 
                onClick={handleInitialSubmit}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-colors shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
              >
                공유 링크 생성하기 <ArrowRight size={20} />
              </button>

              {shareLink && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3"
                >
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">거래처에 보낼 링크</p>
                  <div className="flex gap-2">
                    <input 
                      readOnly 
                      value={shareLink} 
                      className="flex-1 p-2 text-xs bg-white border border-gray-200 rounded-md text-gray-600"
                    />
                    <button 
                      onClick={() => handleCopy(shareLink)}
                      className="bg-white border border-gray-200 p-2 rounded-md hover:bg-gray-50 transition-colors"
                    >
                      {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                    </button>
                  </div>
                  <p className="text-xs text-emerald-600 font-medium">위 링크를 복사하여 카카오톡이나 문자로 거래처에 전달하세요.</p>
                </motion.div>
              )}
            </motion.div>
          )}

          {step === 'recipient-proposal' && data && (
            <motion.div
              key="recipient"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100">
                <h3 className="text-lg font-bold text-emerald-900 mb-4 flex items-center gap-2">
                  <Calendar className="text-emerald-600" /> 제안된 실사 일정
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b border-emerald-100">
                    <span className="text-emerald-700 font-medium">거래처명</span>
                    <span className="text-emerald-900 font-bold">{data.clientInfo.clientName}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-emerald-100">
                    <span className="text-emerald-700 font-medium">담당자</span>
                    <span className="text-emerald-900 font-bold">{data.clientInfo.contactPerson}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-emerald-100">
                    <span className="text-emerald-700 font-medium">실사 구분</span>
                    <span className="text-emerald-900 font-bold">{data.clientInfo.surveyType}</span>
                  </div>
                  <div className="flex justify-between py-4">
                    <span className="text-emerald-700 font-medium">확정 요청 일시</span>
                    <div className="text-right">
                      <p className="text-xl font-black text-emerald-600">{data.initialProposal.date}</p>
                      <p className="text-lg font-bold text-emerald-500">{data.initialProposal.time}</p>
                    </div>
                  </div>
                </div>
              </div>

              {!showAltForm ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button 
                    onClick={handleRecipientAccept}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-2"
                  >
                    <CheckCircle2 size={20} /> 일정 수락하기
                  </button>
                  <button 
                    onClick={() => setShowAltForm(true)}
                    className="bg-white border-2 border-emerald-600 text-emerald-600 hover:bg-emerald-50 font-bold py-4 rounded-xl transition-all flex items-center justify-center gap-2"
                  >
                    <RefreshCw size={20} /> 다른 날짜 제안
                  </button>
                </div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="space-y-4 pt-4 border-t border-gray-100"
                >
                  <h4 className="font-bold text-gray-800">대체 일정 제안</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500">대체 날짜</label>
                      <input 
                        type="date" 
                        className="w-full p-3 border border-gray-200 rounded-lg"
                        value={altProposal.date}
                        onChange={e => setAltProposal({...altProposal, date: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500">대체 시간</label>
                      <input 
                        type="time" 
                        className="w-full p-3 border border-gray-200 rounded-lg"
                        value={altProposal.time}
                        onChange={e => setAltProposal({...altProposal, time: e.target.value})}
                      />
                    </div>
                  </div>
                  <button 
                    onClick={handleRecipientAltSubmit}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-blue-100"
                  >
                    대체 일정 제안 링크 생성
                  </button>
                  <button 
                    onClick={() => setShowAltForm(false)}
                    className="w-full text-gray-400 text-sm font-medium"
                  >
                    취소하고 원래 제안 보기
                  </button>
                </motion.div>
              )}

              {shareLink && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-4 bg-emerald-50 rounded-xl border border-emerald-200 space-y-3"
                >
                  <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">평가위원에게 보낼 링크</p>
                  <div className="flex gap-2">
                    <input 
                      readOnly 
                      value={shareLink} 
                      className="flex-1 p-2 text-xs bg-white border border-emerald-200 rounded-md text-gray-600"
                    />
                    <button 
                      onClick={() => handleCopy(shareLink)}
                      className="bg-white border border-emerald-200 p-2 rounded-md hover:bg-emerald-100 transition-colors"
                    >
                      {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                    </button>
                  </div>
                  <p className="text-xs text-emerald-600 font-medium">위 링크를 복사하여 평가위원에게 다시 보내주세요.</p>
                </motion.div>
              )}
            </motion.div>
          )}

          {step === 'recipient-accepted-initial' && data && (
            <motion.div
              key="sender-review-accept"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="text-center space-y-2">
                <div className="inline-flex p-3 bg-emerald-100 rounded-full text-emerald-600 mb-2">
                  <CheckCircle2 size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">거래처가 일정을 수락했습니다</h3>
                <p className="text-gray-500">최종 확정 버튼을 눌러 거래처에 통보하세요.</p>
              </div>

              <div className="bg-gray-50 p-6 rounded-2xl border border-gray-200">
                <div className="space-y-2 text-sm">
                  <p><span className="text-gray-500">거래처:</span> <span className="font-bold">{data.clientInfo.clientName}</span></p>
                  <p><span className="text-gray-500">일시:</span> <span className="font-bold text-emerald-600">{data.initialProposal.date} {data.initialProposal.time}</span></p>
                </div>
              </div>

              <button 
                onClick={handleSenderFinalizeInitial}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg"
              >
                최종 일정 확정 및 링크 생성
              </button>

              {shareLink && (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">거래처에 보낼 최종 확정 링크</p>
                  <div className="flex gap-2">
                    <input readOnly value={shareLink} className="flex-1 p-2 text-xs bg-white border border-gray-200 rounded-md" />
                    <button onClick={() => handleCopy(shareLink)} className="bg-white border border-gray-200 p-2 rounded-md">
                      {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {step === 'recipient-proposed-alternative' && data && (
            <motion.div
              key="sender-review-alt"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="text-center space-y-2">
                <div className="inline-flex p-3 bg-blue-100 rounded-full text-blue-600 mb-2">
                  <RefreshCw size={32} />
                </div>
                <h3 className="text-xl font-bold text-gray-900">거래처가 대체 일정을 제안했습니다</h3>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 opacity-60">
                  <p className="text-xs font-bold text-gray-400 mb-2">기존 제안</p>
                  <p className="text-sm font-bold">{data.initialProposal.date}</p>
                  <p className="text-sm">{data.initialProposal.time}</p>
                </div>
                <div className="p-4 bg-blue-50 rounded-xl border border-blue-200">
                  <p className="text-xs font-bold text-blue-600 mb-2">거래처 대체 제안</p>
                  <p className="text-sm font-bold text-blue-800">{data.alternativeProposal?.date}</p>
                  <p className="text-sm font-bold text-blue-800">{data.alternativeProposal?.time}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button 
                  onClick={handleSenderAcceptAlt}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-xl shadow-lg"
                >
                  대체 일정 수락
                </button>
                <button 
                  onClick={handleSenderRejectAlt}
                  className="bg-red-500 hover:bg-red-600 text-white font-bold py-4 rounded-xl shadow-lg"
                >
                  거절 (기존 일정 고수)
                </button>
              </div>

              {shareLink && (
                <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 space-y-3">
                  <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">거래처에 보낼 결과 링크</p>
                  <div className="flex gap-2">
                    <input readOnly value={shareLink} className="flex-1 p-2 text-xs bg-white border border-gray-200 rounded-md" />
                    <button onClick={() => handleCopy(shareLink)} className="bg-white border border-gray-200 p-2 rounded-md">
                      {copied ? <Check size={16} className="text-emerald-600" /> : <Copy size={16} />}
                    </button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {step === 'final-status' && data && (
            <motion.div
              key="final"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-8 py-8"
            >
              <div className="relative inline-block">
                <motion.div 
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ type: 'spring', damping: 12 }}
                  className={`p-6 rounded-full ${data.finalStatus === 'alternative-rejected' ? 'bg-amber-100 text-amber-600' : 'bg-emerald-100 text-emerald-600'}`}
                >
                  {data.finalStatus === 'alternative-rejected' ? <AlertCircle size={64} /> : <CheckCircle2 size={64} />}
                </motion.div>
              </div>

              <div className="space-y-2">
                <h2 className="text-3xl font-black text-gray-900">실사 일정 최종 확정</h2>
                <p className={`text-lg font-bold ${data.finalStatus === 'alternative-rejected' ? 'text-amber-600' : 'text-emerald-600'}`}>
                  {data.finalStatus === 'alternative-rejected' 
                    ? '대체 일정이 거절되어 기존 일정으로 확정되었습니다.' 
                    : '일정이 성공적으로 확정되었습니다.'}
                </p>
              </div>

              <div className="bg-white border-2 border-gray-100 rounded-3xl p-8 shadow-sm space-y-4">
                <div className="space-y-1">
                  <p className="text-gray-400 text-sm font-bold uppercase">거래처명</p>
                  <p className="text-2xl font-black text-gray-800">{data.clientInfo.clientName}</p>
                </div>
                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-50">
                  <div className="space-y-1">
                    <p className="text-gray-400 text-xs font-bold uppercase">확정 날짜</p>
                    <p className="text-xl font-black text-emerald-600">{data.finalDate}</p>
                  </div>
                  <div className="space-y-1">
                    <p className="text-gray-400 text-xs font-bold uppercase">확정 시간</p>
                    <p className="text-xl font-black text-emerald-600">{data.finalTime}</p>
                  </div>
                </div>
                <div className="pt-4">
                  <p className="text-sm text-gray-500 font-medium">실사 구분: <span className="text-gray-800 font-bold">{data.clientInfo.surveyType}</span></p>
                </div>
              </div>

              <div className="bg-amber-50 p-4 rounded-xl text-left">
                <p className="text-xs font-bold text-amber-800 mb-2 flex items-center gap-1">
                  <AlertCircle size={14} /> 안내사항
                </p>
                <ul className="text-xs text-amber-900 space-y-1 list-disc list-inside">
                  <li>구비 서류는 메일로 발송 드린 내용을 확인해 주세요.</li>
                  <li>실사 구분에 맞는 서류를 라벨링 하여 준비해 주시기 바랍니다.</li>
                  <li>일정 변경이 불가피한 경우 위 연락처로 즉시 문의 바랍니다.</li>
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {renderFooter()}
      </div>
    </div>
  );
}
