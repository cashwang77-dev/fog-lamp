// 霧裡的燈：結尾問一題「這盞燈想留給誰」，看大家的比例。留言仍走原本的燈火站。
PLAZA.init({ game: 'fog', theme: { bg: '#242b38', fg: '#ece6d8', accent: '#f0a24a', line: '#3b4454', btn: '#1c222d', radius: '14px', font: '"Noto Sans TC","Microsoft JhengHei",sans-serif' }, words: {}, lines: [] });
window.PZ_FOG = function (host) {
  PLAZA.poll(host, { id: 'carry', ask: true, title: '這盞燈，你想留給誰？', sub: '選一個，就看得到大家留給了誰。不會記下你是誰。',
    opts: ['還在照顧家人的人', '忘了回家的路的人', '剛剛送走家人的人', '很久沒回家的人', '今天很累的自己'] });
};
