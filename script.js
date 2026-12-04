const STORAGE_KEY = "my_todos_1234_v1";
const PRIORITIES = ["1", "2", "3", "4"];

let currentFilter = "all";

// localStorage에서 안전하게 불러오기
function loadTodos() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [
        { id: 1, text: "JavaScript 공부하기", completed: false, priority: "1" },
        { id: 2, text: "과제 제출하기", completed: true, priority: "2" },
      ];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error("할 일 불러오기 실패:", err);
    return [];
  }
}

let todos = loadTodos();

// 현재 todos를 localStorage에 저장
function saveTodos() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
  } catch (err) {
    console.error("할 일 저장 실패:", err);
  }
}

// 필터 상태 변경
function setFilter(filter) {
  currentFilter = filter;
  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });
  renderTodos();
}

// 완료된 항목 일괄 삭제
function clearCompletedTodos() {
  const hasCompleted = todos.some((todo) => todo.completed);
  if (!hasCompleted) {
    alert("삭제할 완료된 할 일이 없습니다.");
    return;
  }
  todos = todos.filter((todo) => !todo.completed);
  saveTodos();
  renderTodos();
}

// 화면 렌더링 함수
function renderTodos() {
  const list = document.querySelector("#todoList");
  list.innerHTML = "";

  // 개수 업데이트 (전체 기준 완료 / 전체)
  const completedCount = todos.filter((todo) => todo.completed).length;
  document.querySelector("#todoCount").textContent =
    `완료 ${completedCount} / 전체 ${todos.length}`;

  // 우선순위 1 -> 2 -> 3 -> 4 순으로 정렬 후 현재 필터 적용
  const filteredTodos = [...todos]
    .sort((a, b) => Number(a.priority || 2) - Number(b.priority || 2))
    .filter((todo) => {
      const p = String(todo.priority || "2");
      return currentFilter === "all" || p === currentFilter;
    });

  filteredTodos.forEach((todo) => {
    const priority = PRIORITIES.includes(String(todo.priority))
      ? String(todo.priority)
      : "2";

    // 1. 카드(li) 생성
    const li = document.createElement("li");
    li.classList.add("todo-item");
    if (todo.completed) {
      li.classList.add("completed");
    }

    // 2. 체크박스 + 텍스트 + 우선순위 뱃지 영역 생성
    const contentDiv = document.createElement("div");
    contentDiv.classList.add("todo-content");
    contentDiv.onclick = () => toggleTodo(todo.id);

    const checkCircle = document.createElement("span");
    checkCircle.classList.add("check-circle");

    const textWrap = document.createElement("div");
    textWrap.classList.add("todo-text-wrap");

    const textSpan = document.createElement("span");
    textSpan.classList.add("todo-text");
    textSpan.textContent = todo.text;

    const badge = document.createElement("span");
    badge.classList.add("priority-badge", `p-${priority}`);
    badge.textContent = `${priority}순위`;

    textWrap.append(textSpan, badge);
    contentDiv.append(checkCircle, textWrap);

    // 3. 개별 우선순위(1~4) 바로 변경 셀렉트
    const itemPrioritySelect = document.createElement("select");
    itemPrioritySelect.classList.add("item-priority-select");
    itemPrioritySelect.setAttribute("aria-label", "항목 우선순위 변경");

    PRIORITIES.forEach((level) => {
      const option = document.createElement("option");
      option.value = level;
      option.textContent = `${level}순위`;
      if (level === priority) {
        option.selected = true;
      }
      itemPrioritySelect.appendChild(option);
    });

    itemPrioritySelect.onchange = (e) => {
      e.stopPropagation();
      changePriority(todo.id, e.target.value);
    };

    // 4. 삭제 버튼 생성
    const deleteBtn = document.createElement("button");
    deleteBtn.classList.add("delete-btn");
    deleteBtn.textContent = "삭제";
    deleteBtn.onclick = (e) => {
      e.stopPropagation();
      deleteTodo(todo.id);
    };

    // 5. 조립 및 목록에 추가
    li.append(contentDiv, itemPrioritySelect, deleteBtn);
    list.append(li);
  });
}

// 할 일 추가 함수
function addTodo() {
  const input = document.querySelector("#todoInput");
  const prioritySelect = document.querySelector("#prioritySelect");
  const text = input.value.trim();
  const priority = prioritySelect ? prioritySelect.value : "2";

  if (text === "") {
    alert("할 일을 입력하세요.");
    return;
  }

  const newTodo = {
    id: Date.now(),
    text,
    completed: false,
    priority,
  };

  todos.push(newTodo);
  saveTodos();
  renderTodos();

  input.value = "";
}

// 완료 상태 토글
function toggleTodo(id) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, completed: !todo.completed } : todo
  );
  saveTodos();
  renderTodos();
}

// 우선순위 변경
function changePriority(id, newPriority) {
  todos = todos.map((todo) =>
    todo.id === id ? { ...todo, priority: newPriority } : todo
  );
  saveTodos();
  renderTodos();
}

// 할 일 삭제
function deleteTodo(id) {
  todos = todos.filter((todo) => todo.id !== id);
  saveTodos();
  renderTodos();
}

// 초기 실행
renderTodos();