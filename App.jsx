import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

// ============================================================
// CONFIG
// ============================================================
// ✅ Vercel Proxy ကို ခေါ်ဖို့ URL ကို '/api/script' လို့ ပြောင်းမယ်
const SCRIPT_URL = '/api/script';
// ============================================================
// CUSTOM DROPDOWN (Web Version)
// ============================================================
const CustomDropdown = ({ options, selectedValue, onSelect, placeholder = 'ရွေးပါ' }) => {
  const [visible, setVisible] = useState(false);
  const selectedLabel = options.find(o => o.value === selectedValue)?.label || placeholder;

  return (
    <div className="dropdown-wrapper">
      <div 
        className="dropdown-trigger"
        onClick={() => setVisible(true)}
      >
        <span>{selectedLabel}</span>
        <span className="arrow">▼</span>
      </div>

      {visible && (
        <div className="dropdown-overlay" onClick={() => setVisible(false)}>
          <div className="dropdown-menu" onClick={(e) => e.stopPropagation()}>
            <div className="dropdown-scroll">
              {options.map((option) => (
                <div 
                  key={option.value}
                  className="dropdown-item"
                  onClick={() => {
                    onSelect(option.value);
                    setVisible(false);
                  }}
                >
                  {option.label}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ============================================================
// LOGIN SCREEN
// ============================================================
const LoginScreen = ({ onLogin, storedCreds, onChangePassword }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const [cpStep, setCpStep] = useState(1);
  const [oldPwd, setOldPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [tempNewPwd, setTempNewPwd] = useState('');
  const [isCpLoading, setIsCpLoading] = useState(false);

              const handleLogin = async () => {
    if (!username && !password) return alert('အမည်နှင့် စကားဝှက် ထည့်ပါ');
    if (!username) return alert('အမည် ထည့်ပါ');
    if (!password) return alert('စကားဝှက် ထည့်ပါ');
    setIsLoading(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'login', username, password }),
        mode: 'cors' // ✅ 'no-cors' မဟုတ်ဘဲ 'cors' ကို သုံးရမယ်
      });
      const rawText = await res.text(); // ✅ text() ကို ပြန်သုံးမယ်
      console.log("📥 Raw response from server:", rawText);
      const json = JSON.parse(rawText);
      setIsLoading(false);
      if (json.status === 'success') {
        onLogin();
      } else {
        alert(json.message || 'အမည် သို့မဟုတ် စကားဝှက် မှားနေပါသည်');
      }
    } catch (error) {
      setIsLoading(false);
      console.error("🔥 Full error:", error);
      alert('Error: ' + error.message);
    }
  };

  const handleChangePwd = () => {
    setCpStep(1);
    setOldPwd('');
    setNewPwd('');
    setConfirmPwd('');
  };

  const cpNext = async () => {
    if (cpStep === 1) {
      if (!oldPwd) return alert('စကားဝှက်အဟောင်း ထည့်ပါ');
      setIsCpLoading(true);
      try {
        const res = await fetch(SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'verifyOldPassword', oldPassword: oldPwd })
        });
        const json = await res.json();
        setIsCpLoading(false);
        if (json.status === 'success') {
          setCpStep(2);
        } else {
          return alert(json.message || 'စကားဝှက် မှားယွင်းနေပါသည်။');
        }
      } catch (error) {
        setIsCpLoading(false);
        return alert('Network Error');
      }
    } else if (cpStep === 2) {
      if (!newPwd) return alert('စကားဝှက်အသစ် သတ်မှတ်ပေးပါ');
      setTempNewPwd(newPwd);
      setCpStep(3);
    } else if (cpStep === 3) {
      if (!confirmPwd) return alert('စကားဝှက်အသစ် ထပ်မံအတည်ပြုပေးပါ');
      if (confirmPwd !== tempNewPwd) return alert('စကားဝှက် ၂ ခု မတူညီပါ');
      setIsCpLoading(true);
      try {
        const res = await fetch(SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            action: 'changePassword', 
            oldPassword: oldPwd, 
            newPassword: confirmPwd 
          })
        });
        const json = await res.json();
        setIsCpLoading(false);
        if (json.status === 'success') {
          onChangePassword(confirmPwd);
          alert(json.message || 'စကားဝှက် ပြောင်းလဲပြီးပါပြီ');
        } else {
          alert(json.message || 'Password ပြောင်းလဲရန် မအောင်မြင်ပါ');
        }
      } catch (error) {
        setIsCpLoading(false);
        alert('Network Error');
      }
    }
  };

  const getCpTitle = () => {
    if (cpStep === 1) return 'စကားဝှက်အဟောင်း ထည့်ပါ';
    if (cpStep === 2) return 'စကားဝှက်အသစ် သတ်မှတ်ပေးပါ';
    return 'စကားဝှက်အသစ် ထပ်မံအတည်ပြုပေးပါ';
  };

  return (
    <div className="login-container">
      <div className="login-header">အကောင့်ဝင်ရန်</div>
      <div className="login-box">
        <div className="login-form">
          <label className="login-label">အမည်</label>
          <input className="login-input" placeholder="အမည် ရိုက်ထည့်ပါ" value={username} onChange={(e) => setUsername(e.target.value)} />
          <label className="login-label">စကားဝှက်</label>
          <input className="login-input" type="password" placeholder="စကားဝှက် ရိုက်ထည့်ပါ" value={password} onChange={(e) => setPassword(e.target.value)} />
                    <button className="btn btn-primary" onClick={handleLogin} disabled={isLoading}>
            {isLoading ? <span className="loader"></span> : 'ဝင်မည်'}
          </button>
          <div style={{ marginTop: 15, textAlign: 'center' }}>
            <a className="link-text" onClick={handleChangePwd}>စကားဝှက်ပြောင်းရန်</a>
        </div>
      </div>

      {/* Change Password Modal */}
      {cpStep > 0 && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">{getCpTitle()}</h3>
            <input 
              className="modal-input" 
              type="password" 
              placeholder="..." 
              value={cpStep===1?oldPwd:cpStep===2?newPwd:confirmPwd} 
              onChange={(e) => {
                const val = e.target.value;
                if (cpStep===1) setOldPwd(val);
                else if (cpStep===2) setNewPwd(val);
                else setConfirmPwd(val);
              }} 
            />
            <div className="modal-actions">
              <button className="btn btn-cancel" onClick={() => setCpStep(0)} disabled={isCpLoading}>ပယ်ဖျက်မည်</button>
              <button className="btn btn-primary" onClick={cpNext} disabled={isCpLoading}>
                {isCpLoading ? <span className="loader"></span> : 'အတည်ပြုမည်'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ===========================
// REGISTRATION TAB
// ===========================
const RegTab = ({ userList, fetchUsers, storedCreds }) => {
  const [regCode, setRegCode] = useState('');
  const [regName, setRegName] = useState('');
  const [regViber, setRegViber] = useState('');
  const [regLimit, setRegLimit] = useState('');
  const [regComm, setRegComm] = useState('');
  const [regCredit, setRegCredit] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [pwdModalVisible, setPwdModalVisible] = useState(false);
  const [pwdInput, setPwdInput] = useState('');
  const [actionType, setActionType] = useState('');

  const [topComm, setTopComm] = useState('');
  const [isSettingTopComm, setIsSettingTopComm] = useState(false);
  const [topCommPwdModalVisible, setTopCommPwdModalVisible] = useState(false);
  const [topCommPwdInput, setTopCommPwdInput] = useState('');

  const handleRegister = () => {
    if (!regCode && !regName && !regComm) {
      return alert('ထိုးသားအမှတ်စဥ် / ထိုးသားအမည် / ကော်မရှင် ဖြည့်ပါ');
    }
    if (!regCode) return alert('ထိုးသားကုဒ်နံပါတ် ဖြည့်ပါ');
    if (!regName) return alert('ထိုးသားအမည် ဖြည့်ပါ');
    if (!regComm) return alert('ကော်မရှင် ဖြည့်ပါ');
    setActionType('register');
    setPwdInput('');
    setPwdModalVisible(true);
  };

  const handleDelete = () => {
    if (!selectedUser) return alert('ထိုးသားရွေးချယ်ရန်');
    setActionType('delete');
    setPwdInput('');
    setPwdModalVisible(true);
  };

  const handleSetTopComm = async () => {
    if (!topComm) return alert('အပေါ်ဒိုင် ကော်မရှင် ထည့်ပါ');
    const num = Number(topComm);
    if (isNaN(num) || num < 0 || num > 20) {
      return alert('အပေါ်ဒိုင် ကော်မရှင်သည် 0 မှ 20 ကြားသာ ဖြစ်ရပါမည်');
    }
    setTopCommPwdInput('');
    setTopCommPwdModalVisible(true);
  };

  const confirmTopComm = async () => {
    if (String(topCommPwdInput).trim() !== String(storedCreds.pwd).trim()) {
      setTopCommPwdModalVisible(false);
      return alert('စကားဝှက် မှားနေပါသည်');
    }
    setTopCommPwdModalVisible(false);
    setIsSettingTopComm(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'setTopCommission', value: topComm })
      });
      const json = await res.json();
      if (json.status === 'success') {
        alert('အပေါ်ဒိုင် ကော်မရှင် သတ်မှတ်ပြီးပါပြီ');
        setTopComm('');
      } else {
        alert('Error', json.message);
      }
    } catch (error) {
      alert('Network Error');
    } finally {
      setIsSettingTopComm(false);
    }
  };

  const confirmAction = async () => {
    const confirmedPwd = pwdInput;
    if (String(confirmedPwd).trim() !== String(storedCreds.pwd).trim()) {
      setPwdModalVisible(false);
      setPwdInput('');
      return alert('စကားဝှက် မှားနေပါသည်');
    }
    setPwdModalVisible(false);
    setPwdInput('');

    if (actionType === 'register') {
      setIsRegistering(true);
      try {
        const response = await fetch(SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'registerUser',
            password: confirmedPwd,
            userCode: regCode,
            userName: regName,
            viber: regViber,
            limit: regLimit,
            commission: regComm,
            credit: regCredit
          })
        });
        const json = await response.json();
        if (json.status === 'success') {
          await fetchUsers();
          setRegCode(''); setRegName(''); setRegViber(''); setRegLimit(''); setRegComm(''); setRegCredit('');
          alert('အောင်မြင်စွာ စာရင်းသွင်းပြီးပါပြီ');
        } else {
          alert('Error', json.message);
        }
      } catch (error) {
        alert('Network Error');
      } finally {
        setIsRegistering(false);
      }
    }

    if (actionType === 'delete') {
      setIsDeleting(true);
      try {
        const response = await fetch(SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'deleteUser',
            password: confirmedPwd,
            userCode: selectedUser
          })
        });
        const json = await response.json();
        if (json.status === 'success') {
          await fetchUsers();
          setSelectedUser('');
          alert('စာရင်းမှ ထုတ်ပယ်ပြီးပါပြီ');
        } else {
          alert('Error', json.message);
        }
      } catch (error) {
        alert('Network Error');
      } finally {
        setIsDeleting(false);
      }
    }
  };

  const regOptions = userList.map(u => ({ label: u.name, value: u.code }));
  const deleteOptions = [{ label: '', value: '' }, ...regOptions];

  return (
    <div className="tab-content">
      <div className="tab-header">ထိုးသား စာရင်းသွင်းရန်</div>
      <div className="box">
        <div className="row">
          <label className="field-label">ထိုးသားကုဒ်နံပါတ်</label>
          <input className="input-small" placeholder="1-10" value={regCode} onChange={(e) => setRegCode(e.target.value)} type="number" />
        </div>
        <div className="row">
          <label className="field-label">ထိုးသားအမည်</label>
          <input className="input-small" value={regName} onChange={(e) => setRegName(e.target.value)} />
        </div>
        <div className="row">
          <label className="field-label">ဖုန်းနံပါတ်</label>
          <input className="input-small" value={regViber} onChange={(e) => setRegViber(e.target.value)} />
        </div>
        <div className="row">
          <label className="field-label">ထိုးကြေးကန့်သတ်ချက်</label>
          <input className="input-small" value={regLimit} onChange={(e) => setRegLimit(e.target.value)} type="number" />
        </div>
        <div className="row">
          <label className="field-label">ကော်မရှင်</label>
          <input className="input-small" value={regComm} onChange={(e) => setRegComm(e.target.value)} type="number" />
        </div>
        <div className="row">
          <label className="field-label">ကြိုသွင်းငွေ</label>
          <input className="input-small" value={regCredit} onChange={(e) => setRegCredit(e.target.value)} type="number" />
        </div>
        <button className="btn btn-primary full-width" onClick={handleRegister} disabled={isRegistering}>
          {isRegistering ? <span className="loader"></span> : 'မှတ်ပုံတင်ရန်'}
        </button>

        <div className="row" style={{ marginTop: 20 }}>
          <label className="field-label">ထိုးသားရွေးချယ်ရန်</label>
          <CustomDropdown options={deleteOptions} selectedValue={selectedUser} onSelect={setSelectedUser} placeholder="ရွေးပါ" />
        </div>
        <button className="btn btn-danger full-width" onClick={handleDelete} disabled={isDeleting}>
          {isDeleting ? <span className="loader"></span> : 'ထိုးသားပယ်ဖျက်ရန်'}
        </button>

        <div style={{ marginTop: 20, borderTop: '1px solid #eee', paddingTop: 15 }}>
          <div className="row">
            <label className="field-label">အပေါ်ဒိုင် ကော်မရှင်</label>
            <input className="input-small" placeholder="0-20" value={topComm} onChange={(e) => setTopComm(e.target.value)} type="number" />
          </div>
          <button className="btn btn-primary full-width" onClick={handleSetTopComm} disabled={isSettingTopComm}>
            {isSettingTopComm ? <span className="loader"></span> : 'သတ်မှတ်ရန်'}
          </button>
        </div>
      </div>

      {/* Register/Delete Password Modal */}
      {pwdModalVisible && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">စကားဝှက် ထည့်ပါ</h3>
            <input className="modal-input" type="password" placeholder="Password" value={pwdInput} onChange={(e) => setPwdInput(e.target.value)} />
            <div className="modal-actions">
              <button className="btn btn-cancel" onClick={() => setPwdModalVisible(false)}>ပယ်ဖျက်မည်</button>
              <button className="btn btn-primary" onClick={confirmAction}>အတည်ပြုမည်</button>
            </div>
          </div>
        </div>
      )}

      {/* Top Commission Password Modal */}
      {topCommPwdModalVisible && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">စကားဝှက် ထည့်ပါ</h3>
            <input className="modal-input" type="password" placeholder="Password" value={topCommPwdInput} onChange={(e) => setTopCommPwdInput(e.target.value)} />
            <div className="modal-actions">
              <button className="btn btn-cancel" onClick={() => setTopCommPwdModalVisible(false)}>ပယ်ဖျက်မည်</button>
              <button className="btn btn-primary" onClick={confirmTopComm}>အတည်ပြုမည်</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ===========================
// INPUT SMS TAB
// ===========================
const InputSMSTab = ({ userList, selectedBettor, setSelectedBettor, setGlobalPreviewData, goToPreview }) => {
  const [smsNo, setSmsNo] = useState('');
  const [smsText, setSmsText] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = async () => {
    if (!smsText.trim()) return alert('SMS ထည့်ပါ');
    if (!selectedBettor) return alert('ထိုးသားရွေးပါ');
    if (isSending) return;
    if (!smsNo.trim()) return alert('SMS နံပါတ် ထည့်ပါ');
    const num = Number(smsNo);
    if (isNaN(num) || num < 1 || num > 20) {
      return alert('SMS နံပါတ်သည် 1 မှ 20 ကြားသာ ဖြစ်ရပါမည်');
    }
    setIsSending(true);
    try {
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'parseSMS',
          rawText: smsText.trim(),
          smsNo: smsNo.trim()
        })
      });
      const json = await response.json();
      if (json.status === 'success') {
        let formatted = json.formattedText || '';
        let lines = formatted.split('\n').filter(line => line.trim() !== '');
        let cleanedLines = lines.filter(line => !/^S\d+$/.test(line.trim()));
        let processedOutput = cleanedLines.join('\n').replace(/,/g, '-');
        if (smsNo && smsNo.trim() !== '') {
          processedOutput = `S${smsNo.trim()}\n${processedOutput}`;
        }
        setGlobalPreviewData(processedOutput);
        alert('စရင်းများ သွင်းရန် စစ်ဆေးပါ');
        goToPreview();
      } else {
        alert(json.message || 'SMS ပုံစံပြောင်းရန် မအောင်မြင်ပါ');
      }
    } catch (error) {
      alert('Network Error');
    } finally {
      setIsSending(false);
    }
  };

  const bettorOptions = userList.map(u => ({ label: u.name, value: u.code }));

  return (
    <div className="tab-content">
      <div className="tab-header">2D မက်စေ့ ထည့်ရန်</div>
      <div className="box">
        <div className="row">
          <label className="field-label">ထိုးသားရွေးရန်</label>
          <CustomDropdown options={bettorOptions} selectedValue={selectedBettor} onSelect={setSelectedBettor} placeholder="ရွေးပါ" />
        </div>
        <div className="row">
          <label className="field-label">SMS နံပါတ်</label>
          <input className="input-small" placeholder="1-20" value={smsNo} onChange={(e) => setSmsNo(e.target.value)} type="number" />
        </div>
        <textarea className="input-big" placeholder="ဤနေရာတွင် SMS ကူးထည့်ပါ" value={smsText} onChange={(e) => setSmsText(e.target.value)} />
        <div className="btn-group">
          <button className="btn btn-primary" onClick={handleSend} disabled={isSending}>
            {isSending ? <span className="loader"></span> : 'ပို့ရန်'}
          </button>
          <button className="btn btn-danger" onClick={() => { setSmsText(''); setSmsNo(''); }}>ရှင်းရန်</button>
        </div>
      </div>
    </div>
  );
};

// ===========================
// PREVIEW TAB
// ===========================
const PreviewTab = ({ selectedBettor, previewData, setPreviewData, setGlobalPreviewData, userList }) => {
  const [isRunning, setIsRunning] = useState(false);
  const bettorName = userList.find(u => u.code === selectedBettor)?.name || selectedBettor || 'ထိုးသား';

  const handleRun = async () => {
    if (!previewData) return alert('စစ်ဆေးရန် Data မရှိပါ');
    if (!selectedBettor) return alert('ထိုးသားရွေးပါ');
    setIsRunning(true);
    try {
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'run',
          userCode: selectedBettor,
          message: previewData
        })
      });
      const json = await response.json();
      if (json.status === 'success') {
        alert(`${bettorName} ၏ စရင်းများကို သွင်းပြီးပါပြီ`);
        setPreviewData('');
        setGlobalPreviewData('');
      } else {
        alert(json.message || 'Error');
      }
    } catch (error) {
      alert('Network Error');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="tab-content">
      <div className="tab-header">စစ်ဆေးရန်</div>
      <div className="box">
        <div className="row">
          <label className="field-label">ထိုးသား အမည်</label>
          <div className="display-text">{bettorName}</div>
        </div>
        <textarea className="input-big" placeholder="ပုံစံပြောင်းပြီးသား စာရင်း" value={previewData} onChange={(e) => setPreviewData(e.target.value)} />
        <div className="btn-group">
          <button className="btn btn-success" onClick={handleRun} disabled={isRunning}>
            {isRunning ? <span className="loader"></span> : 'သွင်းမည်'}
          </button>
          <button className="btn btn-danger" onClick={() => { setPreviewData(''); setGlobalPreviewData(''); }}>ရှင်းလင်းမည်</button>
        </div>
      </div>
    </div>
  );
};

// ===========================
// VIEW BET NUMBERS TAB
// ===========================
const ViewBetNumbersTab = ({ userList }) => {
  const [selectedUser, setSelectedUser] = useState('master');
  const [numbers, setNumbers] = useState([]);
  const [count, setCount] = useState('0');
  const [isLoading, setIsLoading] = useState(false);
  const [limit, setLimit] = useState(0);

  const fetchBetNumbers = async () => {
    setIsLoading(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'getBetNumbers',
          userCode: selectedUser
        })
      });
      const json = await res.json();
      if (json.status === 'success') {
        const rawData = json.data || '';
        const numArray = rawData.split(/\s+/).filter(n => n !== '');
        setNumbers(numArray);
        setLimit(Number(json.limit || 0));
        await fetchCount(selectedUser);
      } else {
        alert(json.message || 'Error');
      }
    } catch (error) {
      alert('Network Error');
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCount = async (userCode) => {
    try {
      const res = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'getNumberCount',
          userCode: userCode
        })
      });
      const json = await res.json();
      if (json.status === 'success') {
        setCount(String(json.count || 0));
      }
    } catch (error) {
      console.log('Error fetching count:', error);
    }
  };

  useEffect(() => {
    fetchBetNumbers();
  }, [selectedUser]);

  const getColor = (text) => {
    const parts = text.split('-');
    const amount = Number(parts[1] || 0);
    if (amount >= limit && limit > 0) return 'red';
    return 'black';
  };

  const renderGrid = () => {
    const total = numbers.length;
    if (total === 0) return <div className="empty-text">ဂဏန်းမရှိပါ</div>;
    const colSize = Math.ceil(total / 3);
    const col1 = numbers.slice(0, colSize);
    const col2 = numbers.slice(colSize, colSize * 2);
    const col3 = numbers.slice(colSize * 2);
    return (
      <div className="grid-3">
        <div className="grid-col">{col1.map((num, i) => <div key={i} className="grid-item" style={{ color: getColor(num) }}>{num}</div>)}</div>
        <div className="grid-col">{col2.map((num, i) => <div key={i} className="grid-item" style={{ color: getColor(num) }}>{num}</div>)}</div>
        <div className="grid-col">{col3.map((num, i) => <div key={i} className="grid-item" style={{ color: getColor(num) }}>{num}</div>)}</div>
      </div>
    );
  };

  const userOptions = [
    { label: 'Master', value: 'master' },
    { label: 'Master Only', value: 'masterOnly' },
    { label: 'အပေါ်ဒိုင်', value: 'top' },
    ...userList.filter(u => u && u.name && u.name.trim() !== '').map(u => ({ label: u.name, value: u.code }))
  ];

  return (
    <div className="tab-content">
      <div className="tab-header">ထိုးထားသော ဂဏန်းများ</div>
      <div className="box">
        <div className="row">
          <label className="field-label">ထိုးသူရွေးရန်</label>
          <CustomDropdown options={userOptions} selectedValue={selectedUser} onSelect={setSelectedUser} placeholder="ရွေးပါ" />
        </div>
        <div className="row">
          <label className="field-label" style={{ width: '110px' }}>ဂဏန်းအရေအတွက်</label>
          <div className="display-text">{count}</div>
        </div>
        <div className="scroll-box">
          {isLoading ? <div className="loader-large"></div> : selectedUser === 'top' ? (
            <textarea className="input-big" value={numbers.join('\n')} readOnly />
          ) : renderGrid()}
        </div>
        <button className="btn btn-primary full-width" onClick={fetchBetNumbers} disabled={isLoading}>
          {isLoading ? <span className="loader"></span> : 'ကြည့်ရန်'}
        </button>
      </div>
    </div>
  );
};

// ===========================
// SUMMARY TAB
// ===========================
const SummaryTab = ({ onLogout }) => {
  const [autoLimit, setAutoLimit] = useState('');
  const [setLimit, setSetLimit] = useState('');
  const [result, setResult] = useState('');
  const [totalBet, setTotalBet] = useState('0');
  const [topPercent, setTopPercent] = useState('0');
  const [prize1, setPrize1] = useState('0');
  const [prize2, setPrize2] = useState('0');
  const [topPrize1, setTopPrize1] = useState('0');
  const [topPrize2, setTopPrize2] = useState('0');
  const [balance, setBalance] = useState('0');

  const [isLoadingSetLimit, setIsLoadingSetLimit] = useState(false);
  const [isLoadingResult, setIsLoadingResult] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  const safeNum = (val) => {
    const n = Number(val);
    return isNaN(n) ? '0' : n.toFixed(0);
  };

    const fetchSummary = async () => {
    setIsFetching(true);
    try {
      const res = await fetch(SCRIPT_URL, { // ✅ '?action=getSummary' ကို ဖြုတ်ပါ
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'getSummary' })
      });
      const json = await res.json();
      // ...
      if (json.autoLimit !== undefined && json.autoLimit !== null && json.autoLimit !== '') {
        setAutoLimit(String(json.autoLimit));
      } else {
        setAutoLimit('');
      }
      setTotalBet(safeNum(json.totalBet));
      setTopPercent(safeNum(json.topPercent));
      setPrize1(safeNum(json.prize1));
      setPrize2(safeNum(json.prize2));
      setTopPrize1(safeNum(json.topPrize1));
      setTopPrize2(safeNum(json.topPrize2));
      setBalance(safeNum(json.balance));
    } catch (error) {
      alert('Network Error');
    } finally {
      setIsFetching(false);
    }
  };

  useEffect(() => {
    fetchSummary();
  }, []);

  const handleSetLimit = async () => {
    if (!setLimit) return alert('သတ်မှတ်ရန် ထည့်ပါ');
    setIsLoadingSetLimit(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'setLimit', value: setLimit })
      });
      const json = await res.json();
      if (json.status === 'success') {
        alert('Set Limit အောင်မြင်ပါပြီ');
        await fetchSummary();
        setSetLimit('');
      } else {
        alert('Error');
      }
    } catch (error) {
      alert('Network Error');
    } finally {
      setIsLoadingSetLimit(false);
    }
  };

  const handleSendResult = async () => {
    if (!result) return alert('ရလဒ် ထည့်ပါ');
    setIsLoadingResult(true);
    try {
      const res = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sendResult', value: result })
      });
      const json = await res.json();
      if (json.status === 'success') {
        alert('Result ပို့ပြီးပါပြီ');
        setResult('');
      } else {
        alert('Error');
      }
    } catch (error) {
      alert('Network Error');
    } finally {
      setIsLoadingResult(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('အကောင့်မှ ထွက်ရန် သေချာပါသလား?')) {
      onLogout();
    }
  };

  return (
    <div className="tab-content">
      <div className="tab-header">စရင်းအချုပ်</div>
      <div className="box">
        <div className="row">
          <label className="field-label">Auto Limit</label>
          <input className="input-small" value={autoLimit} readOnly />
        </div>
        <div className="row">
          <label className="field-label">Set Limit</label>
          <div className="row-inline">
            <input className="input-small" value={setLimit} onChange={(e) => setSetLimit(e.target.value)} type="number" />
            <button className="btn btn-primary small-btn" onClick={handleSetLimit} disabled={isLoadingSetLimit}>
              {isLoadingSetLimit ? <span className="loader"></span> : 'Set Limit'}
            </button>
          </div>
        </div>
        <div className="row">
          <label className="field-label">Result</label>
          <div className="row-inline">
            <input className="input-small" placeholder="00-99" value={result} onChange={(e) => setResult(e.target.value)} />
            <button className="btn btn-primary small-btn" onClick={handleSendResult} disabled={isLoadingResult}>
              {isLoadingResult ? <span className="loader"></span> : 'Send Result'}
            </button>
          </div>
        </div>
        <div className="row">
          <label className="field-label">စုစုပေါင်း ထိုးကြေး (%)</label>
          <input className="input-small" value={totalBet} readOnly />
        </div>
        <div className="row">
          <label className="field-label">အပေါ်ဒိုင် %</label>
          <input className="input-small" value={topPercent} readOnly />
        </div>
        <div className="row">
          <label className="field-label">ပေါက်သီး</label>
          <div className="row-inline">
            <input className="input-small" value={prize1} readOnly />
            <input className="input-small" value={prize2} readOnly />
          </div>
        </div>
        <div className="row">
          <label className="field-label">အပေါ်ဒိုင်ပေါက်သီး</label>
          <div className="row-inline">
            <input className="input-small" value={topPrize1} readOnly />
            <input className="input-small" value={topPrize2} readOnly />
          </div>
        </div>
        <div className="row">
          <label className="field-label">လက်ကျန် (+/-)</label>
          <input className="input-small" value={balance} readOnly />
        </div>
        <button className="btn btn-danger full-width" style={{ marginTop: 20 }} onClick={handleLogout}>Log Out</button>
      </div>
    </div>
  );
};

// ===========================
// MANAGE RECORDS TAB
// ===========================
const ManageRecordsTab = ({ userList, storedCreds }) => {
  const [selectedUser, setSelectedUser] = useState('top');
  const [isLoading, setIsLoading] = useState(false);
  const [pwdModalVisible, setPwdModalVisible] = useState(false);
  const [pwdInput, setPwdInput] = useState('');
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [confirmMessage, setConfirmMessage] = useState('');
  const [currentAction, setCurrentAction] = useState('');
  const [drawPickerVisible, setDrawPickerVisible] = useState(false);
  const [selectedDraw, setSelectedDraw] = useState('');

  const [viewDraw, setViewDraw] = useState('All Balance');
  const [tableData, setTableData] = useState([]);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const viewDrawList = ['All Balance','Monday AM','Monday PM','Tuesday AM','Tuesday PM','Wednesday AM','Wednesday PM','Thursday AM','Thursday PM','Friday AM','Friday PM'];
  const saveDrawList = ['Monday AM','Monday PM','Tuesday AM','Tuesday PM','Wednesday AM','Wednesday PM','Thursday AM','Thursday PM','Friday AM','Friday PM'];

  const userOptions = [
    { label: 'All', value: 'all' },
    { label: 'All+Master', value: 'allMaster' },
    { label: 'အပေါ်ဒိုင်', value: 'top' },
    ...userList.map(u => ({ label: u.name, value: u.code }))
  ];

  const fetchTableData = async () => {
    setIsRefreshing(true);
    try {
      const response = await fetch(SCRIPT_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'getManageTable',
          drawName: viewDraw,
          userList: userList
        })
      });
      const json = await response.json();
      if (json.status === 'success') {
        setTableData(json.data);
      } else {
        alert(json.message || 'Error');
      }
    } catch (error) {
      alert('Network Error');
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchTableData();
  }, [viewDraw]);

  const handleSave = () => {
    if (!selectedUser) return alert('ထိုးသားရွေးပါ');
    setCurrentAction('save');
    setDrawPickerVisible(true);
  };

  const handleDeleteOne = () => {
    if (!selectedUser) return alert('ထိုးသားရွေးပါ');
    if (selectedUser === 'top' || selectedUser === 'allMaster') {
      return alert('ဤထိုးသား၏ စရင်းကို ဖျက်၍မရပါ။');
    }
    const userName = selectedUser === 'all' ? 'အားလုံး' : (userList.find(u => u.code === selectedUser)?.name || 'ထိုးသား');
    setCurrentAction('deleteOne');
    setConfirmMessage(`${userName} ၏ ယနေ့အကြိမ် စရင်းကို ဖျက်ရန် သေချာပါသလား?`);
    setConfirmModalVisible(true);
  };

  const handleDeleteWeek = () => {
    if (!selectedUser) return alert('ထိုးသားရွေးပါ');
    const userName = selectedUser === 'top' ? 'အပေါ်ဒိုင်' : 
                     selectedUser === 'all' ? 'အားလုံး' :
                     selectedUser === 'allMaster' ? 'Master အပါအဝင် အားလုံး' :
                     (userList.find(u => u.code === selectedUser)?.name || 'ထိုးသား');
    setCurrentAction('deleteWeek');
    setConfirmMessage(`${userName} ၏ တပတ်စာ စရင်းများကို ဖျက်ရန် သေချာပါသလား?`);
    setConfirmModalVisible(true);
  };

  const executeAction = async () => {
    setConfirmModalVisible(false);
    setPwdModalVisible(true);
  };

  const handlePwdConfirm = async () => {
    if (String(pwdInput).trim() !== String(storedCreds.pwd).trim()) {
      setPwdModalVisible(false);
      setPwdInput('');
      return alert('စကားဝှက် မှားနေပါသည်');
    }
    setPwdModalVisible(false);
    setPwdInput('');
    setIsLoading(true);

    if (currentAction === 'save') {
      try {
        const drawIndex = saveDrawList.indexOf(selectedDraw);
        const response = await fetch(SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'saveOneDraw',
            userCode: selectedUser,
            drawIndex: drawIndex
          })
        });
        const json = await response.json();
        if (json.status === 'success') {
          alert(json.message);
        } else {
          alert(json.message || 'Error');
        }
      } catch (error) {
        alert('Network Error');
      } finally {
        setIsLoading(false);
      }
    } else if (currentAction === 'deleteOne') {
      try {
        const response = await fetch(SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'deleteOneDraw',
            userCode: selectedUser
          })
        });
        const json = await response.json();
        if (json.status === 'success') {
          alert(json.message);
        } else {
          alert(json.message || 'Error');
        }
      } catch (error) {
        alert('Network Error');
      } finally {
        setIsLoading(false);
      }
    } else if (currentAction === 'deleteWeek') {
      try {
        const response = await fetch(SCRIPT_URL, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'deleteWeekDraw',
            userCode: selectedUser
          })
        });
        const json = await response.json();
        if (json.status === 'success') {
          alert(json.message);
        } else {
          alert(json.message || 'Error');
        }
      } catch (error) {
        alert('Network Error');
      } finally {
        setIsLoading(false);
      }
    }
  };

  const calculateTotals = () => {
    const bettorsOnly = tableData.filter(row => row.type === 'bettor');
    let totalBettorAmount = 0, totalBettorPrize = 0, totalBettorBalance = 0;
    let topAmount = 0, topPrize = 0, topBalance = 0;
    bettorsOnly.forEach(row => {
      totalBettorAmount += Number(row.amount || 0);
      totalBettorPrize += Number(row.prize || 0);
      totalBettorBalance += Number(row.balance || 0);
    });
    const top = tableData.find(row => row.type === 'top');
    if (top) {
      topAmount = Number(top.amount || 0);
      topPrize = Number(top.prize || 0);
      topBalance = Number(top.balance || 0);
    }
    return {
      totalAmount: totalBettorAmount - topAmount,
      totalPrize: totalBettorPrize - topPrize,
      totalBalance: (totalBettorBalance + topBalance) * -1
    };
  };

  const totals = calculateTotals();

  const getColor = (val) => {
    const num = Number(val);
    if (num > 0) return 'green';
    if (num < 0) return 'red';
    return 'black';
  };

  return (
    <div className="tab-content">
      <div className="tab-header">စရင်းများ စီမံခန့်ခွဲရန်</div>
      <div className="box">
        <div className="row">
          <label className="field-label">ထိုးသားရွေးရန်</label>
          <CustomDropdown options={userOptions} selectedValue={selectedUser} onSelect={setSelectedUser} placeholder="ရွေးပါ" />
        </div>
        <div className="btn-group-vertical">
          <button className="btn btn-primary full-width" onClick={handleSave} disabled={isLoading}>
            {isLoading && currentAction === 'save' ? <span className="loader"></span> : '၁ ကြိမ်စာ စရင်းများ သိမ်းရန်'}
          </button>
          <button className="btn btn-danger full-width" onClick={handleDeleteOne} disabled={isLoading}>
            {isLoading && currentAction === 'deleteOne' ? <span className="loader"></span> : '၁ ကြိမ်စာ စရင်းများ ဖျက်ရန်'}
          </button>
          <button className="btn btn-danger full-width" onClick={handleDeleteWeek} disabled={isLoading}>
            {isLoading && currentAction === 'deleteWeek' ? <span className="loader"></span> : '၁ ပတ်စာ စရင်းများ ဖျက်ရန်'}
          </button>
        </div>

        <div className="row" style={{ marginTop: 20, borderTop: '1px solid #ccc', paddingTop: 15 }}>
          <label className="field-label">စရင်းများ ကြည့်ရှုရန်</label>
          <CustomDropdown options={viewDrawList.map(d => ({ label: d, value: d }))} selectedValue={viewDraw} onSelect={setViewDraw} placeholder="ရွေးပါ" />
        </div>

        <div className="table-wrapper">
          <div className="table-header">
            <span>အမည်</span><span>ထိုးကြေး</span><span>ပေါက်သီး</span><span>လက်ကျန်</span>
          </div>
          <div className="table-body">
            {tableData.filter(r => r.type === 'bettor').map((row, idx) => (
              <div key={idx} className="table-row">
                <span>{row.name}</span><span>{row.amount}</span><span>{row.prize}</span><span style={{ color: getColor(row.balance) }}>{row.balance}</span>
              </div>
            ))}
            <div className="separator"></div>
            {tableData.filter(r => r.type === 'top').map((row, idx) => (
              <div key={idx} className="table-row">
                <span style={{ fontWeight: 'bold' }}>{row.name}</span><span>{row.amount}</span><span>{row.prize}</span><span style={{ color: getColor(row.balance) }}>{row.balance}</span>
              </div>
            ))}
            <div className="separator"></div>
            <div className="table-row total-row">
              <span style={{ fontWeight: 'bold' }}>Total</span>
              <span>{totals.totalAmount}</span><span>{totals.totalPrize}</span><span style={{ color: getColor(totals.totalBalance), fontWeight: 'bold' }}>{totals.totalBalance}</span>
            </div>
          </div>
        </div>
      </div>

      {drawPickerVisible && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">ကျေးဇူးပြု၍ အကြိမ်ရေ ရွေးပေးပါ</h3>
            <select className="modal-select" value={selectedDraw} onChange={(e) => setSelectedDraw(e.target.value)}>
              <option value="">ရွေးပါ</option>
              {saveDrawList.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
            <div className="modal-actions">
              <button className="btn btn-cancel" onClick={() => setDrawPickerVisible(false)}>ပယ်ဖျက်မည်</button>
              <button className="btn btn-primary" onClick={() => {
                if (!selectedDraw) return alert('ကျေးဇူးပြု၍ အကြိမ်ရေ ရွေးပါ');
                setDrawPickerVisible(false);
                const userName = selectedUser === 'top' ? 'အပေါ်ဒိုင်' : userList.find(u => u.code === selectedUser)?.name || 'ထိုးသား';
                setConfirmMessage(`${userName} ၏ ${selectedDraw} စရင်းကို သိမ်းရန် သေချာပါသလား?`);
                setConfirmModalVisible(true);
              }}>အတည်ပြုမည်</button>
            </div>
          </div>
        </div>
      )}

      {confirmModalVisible && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">အတည်ပြုချက်</h3>
            <p>{confirmMessage}</p>
            <div className="modal-actions">
              <button className="btn btn-cancel" onClick={() => setConfirmModalVisible(false)}>မလုပ်တော့ပါ</button>
              <button className="btn btn-primary" onClick={executeAction}>ပြုလုပ်မည်</button>
            </div>
          </div>
        </div>
      )}

      {pwdModalVisible && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3 className="modal-title">စကားဝှက် ထည့်ပါ</h3>
            <input className="modal-input" type="password" placeholder="Password" value={pwdInput} onChange={(e) => setPwdInput(e.target.value)} />
            <div className="modal-actions">
              <button className="btn btn-cancel" onClick={() => setPwdModalVisible(false)}>ပယ်ဖျက်မည်</button>
              <button className="btn btn-primary" onClick={handlePwdConfirm}>အတည်ပြုမည်</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// ===========================
// INSTRUCTION TAB
// ===========================
const InstructionTab = () => {
  return (
    <div className="tab-content">
      <div className="tab-header">2DLite App အသုံးပြုနည်း လမ်းညွန်</div>
      <div className="box">
        <div className="overview-box">
          <h3>📱 Overview</h3>
          <p>2D စရင်းသွင်းခြင်း၊ ဒိုင်ပြန်တင်ခြင်း၊ နေ့စဉ်၊ အပတ်စဉ် စရင်းများကို မှတ်တမ်းတင်ခြင်းများကို၊ စာအုပ်မလို၊ လယ်ဂျာမလို၊ ကွန်ပျူတာမလို၊ ရုံးခန်းမလို ဖုန်းတစ်လုံးရှိရုံမျှဖြင့် သက်တောင့်သက်သာ ပြုလုပ်နိုင်ရန် အသုံးပြုသော App ဖြစ်ပါသည်။</p>
        </div>
        <h3>📖 App User Manual</h3>
        <ul className="manual-list">
          <li>❶ မိမိ၏ ထိုးသားများကို အရင်ဆုံး မှတ်ပုံတင်ပေးရန် လိုအပ်ပါသည်။ (ထိုးသား ၁၀ ယောက်အထိ လက်ခံနိုင်ပါသည်)</li>
          <li>❷ မိမိ၏ သတ်မှတ်ထားသော Limit Amount ကိုပြန်တင်သော ဒိုင်၏ ကော်မရှင်ကို သတ်မှတ်ပေးရန် လိုအပ်ပါသည်။</li>
          <li>❸ မိမိဆီဝင်လာသော SMSs များကို Copy ယူ၍ 2D မက်စေ့ထည့်ရန် အကွက်ထဲသို့ Paste လုပ်ပါ။ စရင်းများ ပြန်ကြည့် လွယ်ကူစေရန် ထိုးသားအမည်နှင့် SMS အစောင်ရေ နံပါတ်ကို ရွေးပေးပါ။</li>
          <li>❹ စစ်ဆေး၍ ပုံစံမှန်ကန်ပါက သွင်းမည် ခလုတ်ကို နှိပ်ကာ ထိုးသား၏ ဂဏန်းများကို မှတ်တမ်းယူထားနိုင်ပါပြီ။</li>
          <li>❺ ထိုးသား တစ်ယောက်ချင်းဆီ၏ စရင်းများ၊ Limit Amount များကို ကြည့်ရှုစစ်ဆေးနိုင်ပါသည်။</li>
          <li>❻ မိမိ ကစားနိုင်သော Amount ကို Limit သတ်မှတ်ပြီးပါက အပေါ်ဒိုင်ကို ပြန်တင်ရန် အကွက်များကို App မှ အလိုအလျောက် ထုတ်ပေးပါမည်။</li>
          <li>❼ ထိုဂဏန်းများကို copy ယူပြီး အပေါ်ဒိုင်သို့ ပြန်လည်ပေးပို့ပေးရန် ဖြစ်ပါသည်။</li>
          <li>❽ Result ထွက်ပြီးပါက Result ကို ရိုက်နှိပ်ကာ၊ မိမိအပါအဝင် အပေါ်ဒိုင်နှင့် ထိုးသားအားလုံး၏ စရင်းများ၊ အနိုင်အရှုံးလက်ကျန်နှင့် ပေါက်သီးများကို အလွယ်တကူ ကြည့်ရှုနိုင်ပါသည်။</li>
          <li>❾ တစ်ကြိမ်ပြီးသွားတိုင်း တစ်ကြိမ်စာ စရင်းများကို မှတ်တမ်းတွင်သိမ်းကာ နောက်တစ်ကြိမ်အတွက် ပြန်လည်အသုံးပြုနိုင်ပါသည်။</li>
          <li>❿ MonAM မှ FriPM အထိ စရင်းများကို အကြိမ်အရေအလိုက် သို့မဟုတ် နောက်ဆုံးအချိန်အထိ Update စရင်းအချုပ်များကို ကြည့်ရှုနိုင်ပါသည်။</li>
          <li>⓫ ၁ ပတ်စာ စရင်းများ ရှင်းလင်းပြီးပါက Server Maintenance ပြုလုပ်ကာ ပြန်လည်အသုံးပြုနိုင်ပါသည်။</li>
        </ul>
        <h3>📝 စရင်းမသွင်းမီ စစ်ဆေးရန် စံနမူနာပုံစံများ</h3>
        <div className="sample-box">
          <p><b>၁။ ဒဲ့</b> → ဂဏန်း-ထိုးကြေး၊ ဂဏန်း-ဂဏန်း-ဂဏန်း-ထိုးကြေး</p>
          <p><b>၂။ R</b> → ဂဏန်း(R)-ထိုးကြေး၊ ဂဏန်း-ဂဏန်း-ဂဏန်း(R)-ထိုးကြေး</p>
          <p><b>၃။ ထိုးကြေးမတူ R</b> → ဂဏန်း-ထိုးကြေး(R)-ထိုးကြေး</p>
          <p><b>၄။ ထိပ်စည်း</b> → ဂဏန်း(top)-ထိုးကြေး</p>
          <p><b>၅။ နောက်ပိတ်</b> → ဂဏန်း(back)-ထိုးကြေး</p>
          <p><b>၆။ ပတ်/အပါ</b> → ဂဏန်း(p)-ထိုးကြေး</p>
          <p><b>၇။ ခွေ</b> → (ခွေမည့်ဂဏန်းများ)(ky)-ထိုးကြေး</p>
          <p><b>၈။ ခွေပူး</b> → (ခွေပူးမည့်ဂဏန်းများ)(kypu)-ထိုးကြေး</p>
          <p><b>၉။ နက္ခတ်</b> → nakhat-ထိုးကြေး</p>
          <p><b>၁၀။ စုံအပူး/စုံပူး</b> → evenpu-ထိုးကြေး</p>
          <p><b>၁၁။ မအပူး/မပူး</b> → odpu-ထိုးကြေး</p>
          <p><b>၁၂။ ဘရိတ်</b> → ဂဏန်း(b)-ထိုးကြေး</p>
          <p><b>၁၃။ ညီအကို/ညီကို</b> → brother-ထိုးကြေး</p>
        </div>
      </div>
    </div>
  );
};

// ===========================
// MAIN APP
// ===========================
export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [storedCreds, setStoredCreds] = useState({ user: 'Mg Thein', pwd: '123' });
  const [activeTab, setActiveTab] = useState('reg');
  const [selectedBettor, setSelectedBettor] = useState('');
  const [userList, setUserList] = useState([]);
  const [globalPreviewData, setGlobalPreviewData] = useState('');

  const tabs = [
    { key: 'reg', label: 'ထိုးသား' },
    { key: 'input', label: '2D မက်စေ့' },
    { key: 'preview', label: 'စစ်ဆေး' },
    { key: 'view', label: 'ဂဏန်းများ' },
    { key: 'summary', label: 'အချုပ်' },
    { key: 'manage', label: 'စီမံခန့်ခွဲ' },
    { key: 'instruction', label: 'လမ်းညွန်' },
  ];

    const fetchUsers = useCallback(async () => {
    try {
      const res = await fetch(SCRIPT_URL, { // ✅ '?action=getUsers' ကို ဖြုတ်ပါ
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'getUsers' })
      });
      const json = await res.json();
      if (Array.isArray(json)) {
        setUserList(json);
      }
    } catch (error) {
      console.log('Error fetching users:', error);
    }
  }, []);

  useEffect(() => {
    const loadCreds = async () => {
      try {
        const saved = localStorage.getItem('creds');
        if (saved) {
          const parsed = JSON.parse(saved);
          setStoredCreds({
            user: String(parsed.user || '2dlite'),
            pwd: String(parsed.pwd || '12345')
          });
        }
      } catch (error) {
        console.log('Error loading credentials:', error);
      }
    };
    loadCreds();
  }, []);

  useEffect(() => {
    if (isLoggedIn) {
      fetchUsers();
    }
  }, [isLoggedIn, fetchUsers]);

  const handleChangePassword = async (newPwd) => {
    const updated = { ...storedCreds, pwd: newPwd };
    setStoredCreds(updated);
    localStorage.setItem('creds', JSON.stringify(updated));
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setSelectedBettor('');
    setGlobalPreviewData('');
    setActiveTab('reg');
  };

  const goToPreview = useCallback(() => {
    setActiveTab('preview');
  }, []);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'reg':
        return <RegTab userList={userList} fetchUsers={fetchUsers} storedCreds={storedCreds} />;
      case 'input':
        return <InputSMSTab userList={userList} selectedBettor={selectedBettor} setSelectedBettor={setSelectedBettor} setGlobalPreviewData={setGlobalPreviewData} goToPreview={goToPreview} />;
      case 'preview':
        return <PreviewTab selectedBettor={selectedBettor} previewData={globalPreviewData} setPreviewData={setGlobalPreviewData} setGlobalPreviewData={setGlobalPreviewData} userList={userList} />;
      case 'view':
        return <ViewBetNumbersTab userList={userList} />;
      case 'summary':
        return <SummaryTab onLogout={handleLogout} />;
      case 'manage':
        return <ManageRecordsTab userList={userList} storedCreds={storedCreds} />;
      case 'instruction':
        return <InstructionTab />;
      default:
        return null;
    }
  };

  return (
    <div className="app-container">
      {!isLoggedIn ? (
        <LoginScreen onLogin={() => setIsLoggedIn(true)} storedCreds={storedCreds} onChangePassword={handleChangePassword} />
      ) : (
        <div className="app-main">
          <div className="tab-bar">
            {tabs.map(tab => (
              <div 
                key={tab.key} 
                className={`tab-item ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </div>
            ))}
          </div>
          <div className="tab-content-wrapper">
            {renderTabContent()}
          </div>
        </div>
      )}
    </div>
  );
}