
// 이 파일은 학생이 같은 프로젝트에서 이어서 구현합니다.
// 제공 UI를 받은 것만으로 단계 완료를 인정하지 않습니다.
export function createStudentView() {
  return {
    renderIdentity({ me, devices, sessions } = {}) {
      const root = document.createElement('section');
      root.setAttribute('aria-label', '로그인·기기·세션 정보');

      const heading = document.createElement('h3');
      heading.textContent = '로그인 및 기기 정보';
      root.appendChild(heading);

      function modeLabel(mode) {
        if (mode === 'demo') return '예제 자료';
        if (mode === 'disconnected') return '연결 없음';
        if (mode === 'connected') return '연결됨';
        return '확인 불가';
      }

      function statusLabel(status, type) {
        if (type === 'device') {
          if (status === 'compliant') return '보안 기준 충족';
          if (status === 'noncompliant') return '보안 기준 미충족';
          return '확인 불가';
        }

        if (type === 'session') {
          if (status === 'active') return '활성';
          if (status === 'expired') return '만료';
          if (status === 'revoked') return '철회됨';
          return '확인 불가';
        }

        return '확인 불가';
      }

      function resourceMessage(resource, label, value) {
        const line = document.createElement('p');
        const name = document.createElement('strong');
        name.textContent = `${label}: `;
        line.appendChild(name);

        let message = '확인 불가';

        if (resource?.status === 'loading') {
          message = '불러오는 중';
        } else if (resource?.status === 'error') {
          const serverMessage = resource.error?.message;
          message = serverMessage
            ? `연결 실패: ${serverMessage}`
            : '연결 실패';
        } else if (resource?.status === 'ok') {
          message = value || '확인 불가';
        }

        line.appendChild(document.createTextNode(message));

        const mode = document.createElement('span');
        mode.textContent = ` · ${modeLabel(resource?.mode)}`;
        line.appendChild(mode);

        root.appendChild(line);
      }

      const meData = me?.status === 'ok' ? me.data : null;
      const userLabel = meData?.user?.label || null;

      resourceMessage(
        me,
        '로그인 사용자',
        userLabel
      );

      let currentDevice = null;

      if (meData?.device && devices?.status === 'ok') {
        const deviceList = Array.isArray(devices.data)
          ? devices.data
          : [];

        currentDevice = deviceList.find(
          device => device.id === meData.device.id
        ) || meData.device;
      }

      const deviceValue = currentDevice
        ? `${currentDevice.label || currentDevice.id || '확인 불가'} · ${statusLabel(currentDevice.status, 'device')}`
        : null;

      resourceMessage(
        devices,
        '현재 기기',
        deviceValue
      );

      let currentSession = null;

      if (meData?.session && sessions?.status === 'ok') {
        const sessionList = Array.isArray(sessions.data)
          ? sessions.data
          : [];

        currentSession = sessionList.find(
          session => session.id === meData.session.id
        ) || meData.session;
      }

      const sessionValue = currentSession
        ? `${currentSession.id || '현재 세션'} · ${statusLabel(currentSession.status, 'session')}`
        : null;

      resourceMessage(
        sessions,
        '로그인 세션',
        sessionValue
      );

      return root;
    },

    renderDecision() { return '학생 구현 대기: 서버의 판정과 이유를 연결하세요.'; },
    renderEvents() { return '학생 구현 대기: 본인 접속·XDR 기록을 연결하세요.'; },
    renderStatus() { return '학생 구현 대기: 기기·세션·알림과 연결 점검 상태를 구분하세요.'; },
    renderVulnerabilities() { return '학생 구현 대기: 정확한 설치 버전·OSV 출처·조회 시각·부분 결과·조회 실패를 구분하세요.'; },
    renderAiConnection() { return '학생 구현 대기: 모델 응답 점검과 실제 사건 설명을 구분하고 AI 오류·취소·수동 복구를 안내하세요.'; },
    renderExplanation() { return '학생 구현 대기: 선택한 사건의 근거·규칙·현재 상태와 AI 설명을 연결하세요. 제안은 자동 실행하지 않습니다.'; },
    renderAction() { return '학생 구현 대기: 현재 사건·조치·실제 대상·사람 확인·ACK와 원천 효과·unknown을 구분하세요.'; },
  };
}
